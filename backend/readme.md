
# SHADOWTRACE – OSINT Investigation Platform

## Project Overview
SHADOWTRACE is a web-based Open Source Intelligence (OSINT) investigation platform designed to collect and analyze publicly available domain, IP, DNS, SSL and WHOIS information.

## Core Features
- Domain Intelligence
- SSL Certificate Analysis
- WHOIS Lookup
- IP Intelligence
- Subdomain Scanner
- Reverse DNS Lookup
- Investigation History
- Investigation Reports
- CSV Export
- Print / Save Reports as PDF

## Technology Stack
- Frontend: HTML, CSS, JavaScript
- Backend: Python, FastAPI
- API Server: Uvicorn
- Data Storage: Browser LocalStorage
- External Data Sources: DNS and Public IP Intelligence APIs

## How to Run

### 1. Install Dependencies
```bash
python -m pip install fastapi uvicorn dnspython python-whois requests
```

### 2. Start Backend
```bash
cd backend
python -m uvicorn main:app --reload
```

### 3. Open Frontend
Open `frontend/index.html` using VS Code Live Server.

## Disclaimer
This platform is intended for educational and authorized OSINT investigations. It uses publicly available information and should be used responsibly.

## Project Status
Core modules implemented and tested.

# SHADOWTRACE
### OSINT Investigation Platform

## 1. Project Overview
SHADOWTRACE is a web-based Open Source Intelligence (OSINT) investigation platform. It helps users analyze publicly available information related to domains, IP addresses, DNS records, SSL certificates and WHOIS data.

## 2. Project Objectives
- Collect publicly available intelligence.
- Analyze domain and IP information.
- Perform DNS and SSL investigations.
- Organize investigation history.
- Generate investigation reports.

## 3. Core Modules
1. Dashboard
2. Domain Lookup
3. SSL Certificate Analysis
4. WHOIS Lookup
5. IP Intelligence
6. Subdomain Scanner
7. Reverse DNS Lookup
8. Investigation History
9. Investigation Reports

## 4. Technology Stack
- Frontend: HTML, CSS, JavaScript
- Backend: Python, FastAPI
- Server: Uvicorn
- DNS Library: dnspython
- WHOIS Library: python-whois
- HTTP Requests: requests
- Local History: Browser LocalStorage

## 5. How to Run the Project

### Install Dependencies
```bash
python -m pip install fastapi uvicorn dnspython python-whois requests
```

### Start Backend
```bash
cd backend
python -m uvicorn main:app --reload
```

### Start Frontend
Open frontend/index.html using VS Code Live Server.

## 6. API Documentation
After starting the backend, open:
http://127.0.0.1:8000/docs

## 7. Disclaimer
This project is developed for educational and authorized OSINT investigations. Only publicly available information should be accessed and analyzed responsibly.

## 8. Project Status
Core modules implemented and tested.
