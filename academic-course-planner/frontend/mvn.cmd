@echo off
setlocal

set "ROOT=%~dp0"
set "JAVA_HOME=C:\Program Files\Zulu\zulu-17"
set "PATH=%JAVA_HOME%\bin;%ROOT%tools\apache-maven-3.9.9\bin;%PATH%"
set "MAVEN_OPTS=-Djansi.mode=off %MAVEN_OPTS%"

if /I "%~1"=="spring-boot:run" (
  netstat -ano | findstr /R /C:":8001 .*LISTENING" >nul
  if not errorlevel 1 (
    echo Spring Boot is already running on port 8001.
    echo Stop the existing Spring Boot process first if you want Maven to restart it.
    exit /b 0
  )
)

if /I "%CD%"=="%ROOT:~0,-1%" (
  cd /d "%ROOT%springboot-backend"
)

call "%ROOT%tools\apache-maven-3.9.9\bin\mvn.cmd" -Dmaven.repo.local="%USERPROFILE%\.m2\repository" %*
