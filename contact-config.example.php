<?php
/**
 * Lifebuoy ABA LLC — Contact Form Configuration Template.
 *
 * Copy this file to `contact-config.php` on the Hostinger server and fill in
 * the real SMTP password (and optional reCAPTCHA v3 secret).
 *
 * SECURITY: `contact-config.php` is listed in `.gitignore` and blocked by `.htaccess`.
 * Never commit real credentials to Git.
 */

return [
    // Hostinger SMTP settings (matches Report 042 in Lifebuoy-Academy)
    'smtp_host' => 'smtp.hostinger.com',
    'smtp_port' => 465,
    'smtp_secure' => 'ssl', // 'ssl' for port 465
    'smtp_user' => 'noreply@lifebuoyaba.com',
    'smtp_pass' => '', // <-- REQUIRED: Hostinger mailbox password for noreply@lifebuoyaba.com

    // Mail envelope
    'from_email' => 'noreply@lifebuoyaba.com',
    'from_name' => 'Lifebuoy ABA LLC Website',
    'to_email' => 'info@lifebuoyaba.com',
    'to_name' => 'Lifebuoy ABA LLC Team',

    // Optional: Google reCAPTCHA v3 verification (leave empty to skip server check)
    'recaptcha_secret' => '',
    'recaptcha_min_score' => 0.5,

    // Rate limiting per IP
    'rate_limit_max' => 5,
    'rate_limit_window_sec' => 900, // 15 minutes
];
