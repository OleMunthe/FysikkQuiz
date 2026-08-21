# Reparerer norske bokstaver og piler i alle HTML-filer
# i samme mappe som scriptet og alle undermapper.
# Lager IKKE backup.

$utf8 = New-Object System.Text.UTF8Encoding($false)

# Korrekte tegn
$ae = [char]0x00E6
$oe = [char]0x00F8
$aa = [char]0x00E5

$AE = [char]0x00C6
$OE = [char]0x00D8
$AA = [char]0x00C5

# Feilaktige sekvenser
$badAE = ([char]0x00C3).ToString() + [char]0x00A6
$badOE = ([char]0x00C3).ToString() + [char]0x00B8
$badAA = ([char]0x00C3).ToString() + [char]0x00A5

$badAEupper = ([char]0x00C3).ToString() + [char]0x0086
$badOEupper = ([char]0x00C3).ToString() + [char]0x0098
$badAAupper = ([char]0x00C3).ToString() + [char]0x0085

# Pil-feilen: â†
$badLeftArrow =
    ([char]0x00E2).ToString() +
    [char]0x2020 +
    [char]0x0090

$leftArrow = [char]0x2190


$htmlFiler = Get-ChildItem `
    -Path $PSScriptRoot `
    -Filter "*.html" `
    -Recurse `
    -File

Write-Host ""
Write-Host "Fant $($htmlFiler.Count) HTML-filer." -ForegroundColor Cyan
Write-Host ""

foreach ($item in $htmlFiler) {

    $fil = $item.FullName

    try {

        $tekst = [System.IO.File]::ReadAllText(
            $fil,
            [System.Text.Encoding]::UTF8
        )

        $original = $tekst

        # Norske bokstaver
        $tekst = $tekst.Replace($badAE, $ae)
        $tekst = $tekst.Replace($badOE, $oe)
        $tekst = $tekst.Replace($badAA, $aa)

        $tekst = $tekst.Replace($badAEupper, $AE)
        $tekst = $tekst.Replace($badOEupper, $OE)
        $tekst = $tekst.Replace($badAAupper, $AA)

        # Venstrepil
        $tekst = $tekst.Replace($badLeftArrow, $leftArrow)

        if ($tekst -ne $original) {

            [System.IO.File]::WriteAllText(
                $fil,
                $tekst,
                $utf8
            )

            Write-Host "Reparert: $fil" -ForegroundColor Green
        }
        else {
            Write-Host "Ingen feil funnet: $fil" -ForegroundColor DarkGray
        }
    }
    catch {

        Write-Host "FEIL: $fil" -ForegroundColor Red
        Write-Host $_.Exception.Message -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Ferdig!" -ForegroundColor Cyan
Read-Host "Trykk Enter for aa lukke"