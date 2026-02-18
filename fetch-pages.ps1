# PowerShell script to fetch authenticated pages
# You'll need to get your cookies from the browser first

Write-Host "This script will help you fetch the portal pages using curl with authentication cookies."
Write-Host ""
Write-Host "To get your cookies:"
Write-Host "1. While logged into the portal, press F12"
Write-Host "2. Go to the 'Application' or 'Storage' tab"
Write-Host "3. Click 'Cookies' on the left"
Write-Host "4. Copy the cookie values"
Write-Host ""

# Example URLs to try
$urls = @(
    "https://apps.knust.edu.gh/students/StudentInfo/ViewStatus",
    "https://apps.knust.edu.gh/students/CourseRegistration/Register",
    "https://apps.knust.edu.gh/students/CourseRegistration/RegistrationSlip",
    "https://apps.knust.edu.gh/students/Home/StatusChecker",
    "https://apps.knust.edu.gh/students/Home/CourseRegistration",
    "https://apps.knust.edu.gh/students/Home/RegistrationSlip"
)

Write-Host "Trying common URLs without authentication (will likely redirect to login):"
Write-Host ""

foreach ($url in $urls) {
    Write-Host "Trying: $url"
    try {
        $response = Invoke-WebRequest -Uri $url -Method Get -UseBasicParsing -ErrorAction Stop
        Write-Host "  SUCCESS! Status: $($response.StatusCode)" -ForegroundColor Green
        
        # Save the HTML
        $filename = ($url -replace 'https://apps.knust.edu.gh/students/', '' -replace '/', '_') + '.html'
        $response.Content | Out-File -FilePath $filename -Encoding UTF8
        Write-Host "  Saved to: $filename" -ForegroundColor Green
    }
    catch {
        Write-Host "  Failed: $($_.Exception.Message)" -ForegroundColor Yellow
    }
    Write-Host ""
}

Write-Host "If all failed, you'll need to provide cookies. Run this script with cookies:"
Write-Host '$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession'
Write-Host '$cookie = New-Object System.Net.Cookie("YourCookieName", "YourCookieValue", "/", "apps.knust.edu.gh")'
Write-Host '$session.Cookies.Add($cookie)'
