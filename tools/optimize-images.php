<?php
/**
 * Generate WebP counterparts for all JPEG images in assets/.
 * Keeps original .jpg files intact as fallback.
 *
 * Usage: php tools/optimize-images.php
 */

declare(strict_types=1);

$assetsDir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'assets';
$quality = 82;

if (!extension_loaded('gd') || !function_exists('imagewebp')) {
    fwrite(STDERR, "ERROR: PHP GD with WebP support is required.\n");
    exit(1);
}

$files = glob($assetsDir . DIRECTORY_SEPARATOR . '*.jpg');
if (!$files) {
    fwrite(STDERR, "No JPEG files found in $assetsDir\n");
    exit(1);
}

sort($files, SORT_NATURAL | SORT_FLAG_CASE);

$totalJpg = 0;
$totalWebp = 0;
$count = 0;

printf("%-16s %-10s %10s %10s %8s\n", 'File', 'Dims', 'JPG (B)', 'WebP (B)', 'Saved');
echo str_repeat('-', 60) . "\n";

foreach ($files as $jpgPath) {
    $base = basename($jpgPath);
    $webpPath = preg_replace('/\.jpg$/i', '.webp', $jpgPath);
    $info = @getimagesize($jpgPath);
    if (!$info) {
        fwrite(STDERR, "SKIP unreadable: $base\n");
        continue;
    }

    $src = @imagecreatefromjpeg($jpgPath);
    if (!$src) {
        fwrite(STDERR, "SKIP decode failed: $base\n");
        continue;
    }

    imagepalettetotruecolor($src);
    imagealphablending($src, true);
    imagesavealpha($src, true);

    if (!imagewebp($src, $webpPath, $quality)) {
        imagedestroy($src);
        fwrite(STDERR, "FAIL write WebP: $webpPath\n");
        exit(1);
    }
    imagedestroy($src);

    $jpgSize = filesize($jpgPath);
    $webpSize = filesize($webpPath);
    $totalJpg += $jpgSize;
    $totalWebp += $webpSize;
    $count++;
    $pct = $jpgSize > 0 ? round((1 - $webpSize / $jpgSize) * 100, 1) : 0.0;

    printf("%-16s %-10s %10s %10s %7s%%\n", $base, $info[0] . 'x' . $info[1], number_format($jpgSize), number_format($webpSize), $pct);
}

$totalPct = $totalJpg > 0 ? round((1 - $totalWebp / $totalJpg) * 100, 1) : 0.0;
echo str_repeat('-', 60) . "\n";
printf("TOTAL (%2d files) %-10s %10s %10s %7s%%\n", $count, '', number_format($totalJpg), number_format($totalWebp), $totalPct);
echo "Saved bytes: " . number_format($totalJpg - $totalWebp) . " B\n";
