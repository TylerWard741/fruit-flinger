<#
.SYNOPSIS
  Creates the label set used by the personal-project-workflow process on a GitHub repo.

.PARAMETER Repo
  "<owner>/<repo>", e.g. "TylerWard741/my-new-project". Requires `gh` to be authenticated already.

.EXAMPLE
  .\bootstrap-labels.ps1 -Repo "TylerWard741/my-new-project"
#>
param(
    [Parameter(Mandatory = $true)]
    [string]$Repo
)

$labels = @(
    @{ Name = "epic";           Color = "5319E7"; Description = "A goal this project is working toward" }
    @{ Name = "user-story";     Color = "0E8A16"; Description = "A measurable objective under an epic" }
    @{ Name = "task";           Color = "1D76DB"; Description = "A concrete piece of work" }
    @{ Name = "bug";            Color = "D93F0B"; Description = "Something broken" }
    @{ Name = "documentation";  Color = "0075CA"; Description = "Docs/spec/proposal work, standalone" }
    @{ Name = "priority:high";  Color = "B60205"; Description = "" }
    @{ Name = "priority:medium";Color = "FBCA04"; Description = "" }
    @{ Name = "priority:low";   Color = "C2E0C6"; Description = "" }
    @{ Name = "sp:1";           Color = "EDEDED"; Description = "Story points: 1" }
    @{ Name = "sp:2";           Color = "EDEDED"; Description = "Story points: 2" }
    @{ Name = "sp:3";           Color = "EDEDED"; Description = "Story points: 3" }
    @{ Name = "sp:5";           Color = "EDEDED"; Description = "Story points: 5" }
    @{ Name = "sp:8";           Color = "EDEDED"; Description = "Story points: 8 (consider splitting)" }
)

foreach ($label in $labels) {
    Write-Host "Creating/updating label '$($label.Name)' on $Repo..."
    gh label create $label.Name `
        --repo $Repo `
        --color $label.Color `
        --description $label.Description `
        --force
}

Write-Host ""
Write-Host "Labels done. Still needs doing by hand (gh's API can't create these):"
Write-Host "  - GitHub Project (v2) board with columns: Backlog, To Do, In Progress, In Review, Done"
Write-Host "  - develop branch (git checkout -b develop; git push -u origin develop), if not already made"
