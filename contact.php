<?php
/**
 * Lifebuoy ABA LLC — Contact Form Handler (Zero-dependency PHP 8+ SMTP-over-SSL).
 *
 * Accepts POST requests (JSON or form-urlencoded) and sends inquiry emails via
 * Hostinger SMTP (`smtp.hostinger.com:465` SSL) configured in `contact-config.php`.
 *
 * Returns JSON: { "ok": true|false, "message": "..." }
 */

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function respond(int $status, bool $ok, string $message): never
{
    http_response_code($status);
    echo json_encode(['ok' => $ok, 'message' => $message], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function clean_header_value(string $value): string
{
    return trim(str_replace(["\r", "\n", "\0"], ' ', $value));
}

function clean_text(string $value, int $maxLen = 2000): string
{
    $value = str_replace("\0", '', trim($value));
    if (function_exists('mb_substr')) {
        return mb_substr($value, 0, $maxLen, 'UTF-8');
    }
    return substr($value, 0, $maxLen);
}

function encode_mime_header(string $text): string
{
    $text = clean_header_value($text);
    if (preg_match('/^[\x20-\x7E]*$/', $text)) {
        return $text;
    }
    return '=?UTF-8?B?' . base64_encode($text) . '?=';
}

function check_rate_limit(string $ip, int $maxRequests, int $windowSec): bool
{
    $dir = sys_get_temp_dir();
    $file = $dir . DIRECTORY_SEPARATOR . 'lb_contact_rl_' . sha1($ip) . '.json';
    $now = time();
    $timestamps = [];

    if (is_file($file)) {
        $raw = @file_get_contents($file);
        $decoded = is_string($raw) ? json_decode($raw, true) : null;
        if (is_array($decoded)) {
            foreach ($decoded as $ts) {
                if (is_int($ts) && ($now - $ts) < $windowSec) {
                    $timestamps[] = $ts;
                }
            }
        }
    }

    if (count($timestamps) >= $maxRequests) {
        return false;
    }

    $timestamps[] = $now;
    @file_put_contents($file, json_encode($timestamps), LOCK_EX);
    return true;
}

function verify_recaptcha(string $secret, string $token, float $minScore, string $ip): bool
{
    if ($token === '') {
        return false;
    }
    $postData = http_build_query([
        'secret' => $secret,
        'response' => $token,
        'remoteip' => $ip,
    ]);
    $ctx = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => "Content-Type: application/x-www-form-urlencoded\r\n",
            'content' => $postData,
            'timeout' => 8,
        ],
    ]);
    $raw = @file_get_contents('https://www.recaptcha.net/recaptcha/api/siteverify', false, $ctx);
    if (!is_string($raw)) {
        return false;
    }
    $res = json_decode($raw, true);
    if (!is_array($res) || empty($res['success'])) {
        return false;
    }
    if (isset($res['score']) && (float)$res['score'] < $minScore) {
        return false;
    }
    return true;
}

function smtp_read($fp): string
{
    $data = '';
    while (!feof($fp)) {
        $line = fgets($fp, 515);
        if ($line === false) {
            break;
        }
        $data .= $line;
        if (strlen($line) >= 4 && $line[3] === ' ') {
            break;
        }
    }
    return $data;
}

function smtp_cmd($fp, string $cmd, array $expectedCodes): string
{
    fwrite($fp, $cmd . "\r\n");
    $resp = smtp_read($fp);
    $code = (int)substr($resp, 0, 3);
    if (!in_array($code, $expectedCodes, true)) {
        throw new RuntimeException('SMTP unexpected response for command: ' . $code);
    }
    return $resp;
}

function send_smtp_mail(array $cfg, string $subject, string $body, string $replyToEmail, string $replyToName): void
{
    $host = (string)($cfg['smtp_host'] ?? 'smtp.hostinger.com');
    $port = (int)($cfg['smtp_port'] ?? 465);
    $secure = strtolower((string)($cfg['smtp_secure'] ?? 'ssl'));
    $user = (string)($cfg['smtp_user'] ?? '');
    $pass = (string)($cfg['smtp_pass'] ?? '');
    $fromEmail = clean_header_value((string)($cfg['from_email'] ?? $user));
    $fromName = clean_header_value((string)($cfg['from_name'] ?? 'Lifebuoy ABA LLC'));
    $toEmail = clean_header_value((string)($cfg['to_email'] ?? 'info@lifebuoyaba.com'));
    $toName = clean_header_value((string)($cfg['to_name'] ?? 'Lifebuoy ABA LLC'));

    $remote = ($secure === 'ssl' ? 'ssl://' : '') . $host . ':' . $port;
    $errno = 0;
    $errstr = '';
    $fp = @stream_socket_client($remote, $errno, $errstr, 15, STREAM_CLIENT_CONNECT);
    if (!$fp) {
        throw new RuntimeException("SMTP connect failed: $errno $errstr");
    }
    stream_set_timeout($fp, 15);

    try {
        $greeting = smtp_read($fp);
        if ((int)substr($greeting, 0, 3) !== 220) {
            throw new RuntimeException('SMTP invalid greeting');
        }

        $ehloHost = clean_header_value($_SERVER['SERVER_NAME'] ?? 'lifebuoyaba.com');
        smtp_cmd($fp, 'EHLO ' . ($ehloHost !== '' ? $ehloHost : 'lifebuoyaba.com'), [250]);
        smtp_cmd($fp, 'AUTH LOGIN', [334]);
        smtp_cmd($fp, base64_encode($user), [334]);
        smtp_cmd($fp, base64_encode($pass), [235]);
        smtp_cmd($fp, 'MAIL FROM:<' . $fromEmail . '>', [250]);
        smtp_cmd($fp, 'RCPT TO:<' . $toEmail . '>', [250, 251]);
        smtp_cmd($fp, 'DATA', [354]);

        $date = gmdate('D, d M Y H:i:s +0000');
        $msgId = '<' . bin2hex(random_bytes(12)) . '@lifebuoyaba.com>';
        $headers = [
            'Date: ' . $date,
            'Message-ID: ' . $msgId,
            'From: ' . encode_mime_header($fromName) . ' <' . $fromEmail . '>',
            'To: ' . encode_mime_header($toName) . ' <' . $toEmail . '>',
            'Reply-To: ' . encode_mime_header($replyToName) . ' <' . clean_header_value($replyToEmail) . '>',
            'Subject: ' . encode_mime_header($subject),
            'MIME-Version: 1.0',
            'Content-Type: text/plain; charset=UTF-8',
            'Content-Transfer-Encoding: quoted-printable',
        ];

        $normalizedBody = preg_replace('/\r\n|\r|\n/', "\r\n", $body);
        $encodedBody = quoted_printable_encode($normalizedBody);
        $payload = implode("\r\n", $headers) . "\r\n\r\n" . $encodedBody;
        // Escape leading dots (RFC 5321 transparency)
        $payload = preg_replace('/^\./m', '..', $payload);
        fwrite($fp, $payload . "\r\n.\r\n");
        $dataResp = smtp_read($fp);
        if ((int)substr($dataResp, 0, 3) !== 250) {
            throw new RuntimeException('SMTP DATA rejected');
        }
        fwrite($fp, "QUIT\r\n");
    } finally {
        fclose($fp);
    }
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    respond(405, false, 'Method not allowed.');
}

// Parse JSON or form-encoded body
$contentType = strtolower((string)($_SERVER['CONTENT_TYPE'] ?? ''));
$input = [];
if (str_contains($contentType, 'application/json')) {
    $rawBody = file_get_contents('php://input');
    $decoded = is_string($rawBody) ? json_decode($rawBody, true) : null;
    if (is_array($decoded)) {
        $input = $decoded;
    }
} else {
    $input = $_POST;
}

// Honeypot trap
if (!empty($input['website'])) {
    respond(200, true, "Thank you! We've received your inquiry and will respond within 24 hours.");
}

// Service map (allowlisted)
$services = [
    'in-home' => 'In-Home ABA Therapy',
    'center-based' => 'Center-Based Services',
    'school' => 'School Consultation',
    'parent-training' => 'Parent & Caregiver Training',
    'social-skills' => 'Social Skills Groups',
    'assessment' => 'Assessment & Evaluation',
    'qaba-abat' => 'QABA Coursework: ABAT® (40 hrs — Live)',
    'qaba-qasps' => 'QABA Coursework: QASP-S® (188 hrs — Waitlist/Inquiry)',
    'qaba-qba' => 'QABA Coursework: QBA® (270 hrs — Waitlist/Inquiry)',
    'not-sure' => 'Not Sure / Need Guidance',
];

$name = clean_text((string)($input['name'] ?? ''), 120);
$email = clean_text((string)($input['email'] ?? ''), 180);
$phone = clean_text((string)($input['phone'] ?? ''), 40);
$childAge = clean_text((string)($input['child_age'] ?? ''), 60);
$serviceKey = clean_text((string)($input['service'] ?? ''), 40);
$message = clean_text((string)($input['message'] ?? ''), 3000);
$recaptchaToken = clean_text((string)($input['recaptcha_token'] ?? ''), 4096);

if ($name === '' || mb_strlen($name) < 2) {
    respond(422, false, 'Please enter your full name.');
}
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(422, false, 'Please enter a valid email address.');
}
if ($phone === '' || mb_strlen($phone) < 6) {
    respond(422, false, 'Please enter a valid phone number.');
}
if (!array_key_exists($serviceKey, $services)) {
    respond(422, false, 'Please select a service or QABA course.');
}

$configPath = __DIR__ . DIRECTORY_SEPARATOR . 'contact-config.php';
if (!is_file($configPath)) {
    respond(503, false, 'Our online form is currently being configured. Please email info@lifebuoyaba.com or call (703) 499-1179 directly.');
}

$config = require $configPath;
if (!is_array($config) || empty($config['smtp_pass'])) {
    respond(503, false, 'Our online form is currently being configured. Please email info@lifebuoyaba.com or call (703) 499-1179 directly.');
}

$ip = (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
$maxReq = (int)($config['rate_limit_max'] ?? 5);
$windowSec = (int)($config['rate_limit_window_sec'] ?? 900);
if (!check_rate_limit($ip, $maxReq, $windowSec)) {
    respond(429, false, 'Too many inquiries sent recently. Please wait a few minutes or call (703) 499-1179.');
}

if (!empty($config['recaptcha_secret'])) {
    $minScore = (float)($config['recaptcha_min_score'] ?? 0.5);
    if (!verify_recaptcha((string)$config['recaptcha_secret'], $recaptchaToken, $minScore, $ip)) {
        respond(403, false, 'Verification failed. Please try again or email info@lifebuoyaba.com directly.');
    }
}

$serviceLabel = $services[$serviceKey];
$subject = 'New Inquiry — ' . $serviceLabel . ' (' . $name . ')';
$bodyLines = [
    'New website inquiry submitted via https://lifebuoyaba.com/contact.html',
    str_repeat('-', 58),
    'Full Name:    ' . $name,
    'Email:        ' . $email,
    'Phone:        ' . $phone,
    'Service:      ' . $serviceLabel,
];
if ($childAge !== '') {
    $bodyLines[] = "Child's Age:  " . $childAge;
}
$bodyLines[] = 'Submitted At: ' . gmdate('Y-m-d H:i:s') . ' UTC';
$bodyLines[] = '';
$bodyLines[] = 'Message:';
$bodyLines[] = $message !== '' ? $message : '(No additional message provided)';
$bodyLines[] = '';
$bodyLines[] = str_repeat('-', 58);
$bodyLines[] = 'Note: Visitors were reminded not to submit sensitive PHI via this form.';

try {
    send_smtp_mail($config, $subject, implode("\n", $bodyLines), $email, $name);
    respond(200, true, "Thank you! We've received your inquiry and will contact you within 24 hours.");
} catch (Throwable $e) {
    error_log('Lifebuoy contact.php error: ' . $e->getMessage());
    respond(500, false, 'Unable to send your message right now. Please email info@lifebuoyaba.com or call (703) 499-1179.');
}
