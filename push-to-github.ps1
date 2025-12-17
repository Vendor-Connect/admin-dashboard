# PowerShell script to push code to GitHub
Write-Host "Initializing Git repository and pushing to GitHub..." -ForegroundColor Green
Write-Host ""

try {
    # Check if git is available
    git --version
    
    # Initialize git repository
    git init
    
    # Add all files
    git add .
    
    # Commit changes
    git commit -m "Remove copyright and branding text from admin template"
    
    # Prompt for GitHub repository URL
    $repoUrl = Read-Host "Enter your GitHub repository URL (e.g., https://github.com/username/repo-name.git)"
    
    # Add remote origin
    git remote add origin $repoUrl
    
    # Push to GitHub
    git branch -M main
    git push -u origin main
    
    Write-Host ""
    Write-Host "Success! Your code has been pushed to GitHub." -ForegroundColor Green
}
catch {
    Write-Host "Error: Git is not installed or repository URL is invalid." -ForegroundColor Red
    Write-Host "Please install Git from: https://git-scm.com/download/windows" -ForegroundColor Yellow
}

Read-Host "Press Enter to continue"