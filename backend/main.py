
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import socket
import ssl
import whois
import dns.resolver
import requests
import ipaddress
from datetime import datetime

app = FastAPI(
    title="SHADOWTRACE OSINT API",
    description="OSINT Domain and Network Intelligence Platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def valid_domain(domain):
    try:
        domain = domain.strip().lower()
        if len(domain) > 253 or "." not in domain:
            return False
        labels = domain.rstrip(".").split(".")
        return all(
            label and len(label) <= 63
            and label[0].isalnum()
            and label[-1].isalnum()
            and all(c.isalnum() or c == "-" for c in label)
            for label in labels
        )
    except Exception:
        return False


def valid_ip(ip):
    try:
        ipaddress.ip_address(ip)
        return True
    except ValueError:
        return False


@app.get("/")
def home():
    return {
        "project": "SHADOWTRACE OSINT",
        "status": "Online",
        "version": "1.0.0"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


# DOMAIN ANALYSIS
@app.get("/api/domain/{domain}")
def domain_analysis(domain: str):
    if not valid_domain(domain):
        raise HTTPException(400, "Invalid domain")

    try:
        addresses = socket.getaddrinfo(domain, None)
        ips = sorted(set(item[4][0] for item in addresses))

        dns_records = {}
        for record_type in ["A", "AAAA", "MX", "NS", "TXT"]:
            try:
                answers = dns.resolver.resolve(domain, record_type)
                dns_records[record_type] = [str(r) for r in answers]
            except Exception:
                dns_records[record_type] = []

        return {
            "domain": domain,
            "ip": ips[0] if ips else None,
            "ip_addresses": ips,
            "dns_records": dns_records,
            "status": "success",
            "analyzed_at": datetime.now().isoformat()
        }
    except Exception as e:
        raise HTTPException(500, str(e))


# SSL ANALYSIS
@app.get("/api/ssl/{domain}")
def ssl_analysis(domain: str):
    if not valid_domain(domain):
        raise HTTPException(400, "Invalid domain")

    try:
        context = ssl.create_default_context()

        with socket.create_connection((domain, 443), timeout=8) as sock:
            with context.wrap_socket(sock, server_hostname=domain) as secure:
                cert = secure.getpeercert()
                cipher = secure.cipher()

        return {
            "domain": domain,
            "status": "Valid",
            "issuer": dict(x[0] for x in cert.get("issuer", [])),
            "subject": dict(x[0] for x in cert.get("subject", [])),
            "valid_from": cert.get("notBefore"),
            "valid_until": cert.get("notAfter"),
            "serial_number": cert.get("serialNumber"),
            "protocol": secure.version(),
            "signature_algorithm": cert.get("signatureAlgorithm", "Not provided"),
            "cipher": cipher[0] if cipher else None
        }
    except Exception as e:
        raise HTTPException(500, str(e))


# WHOIS LOOKUP
@app.get("/api/whois/{domain}")
def whois_lookup(domain: str):
    if not valid_domain(domain):
        raise HTTPException(400, "Invalid domain")

    try:
        data = whois.whois(domain)

        def safe_date(value):
            if isinstance(value, list):
                value = value[0] if value else None
            return value.isoformat() if hasattr(value, "isoformat") else str(value) if value else None

        return {
            "domain": domain,
            "registrar": data.registrar,
            "creation_date": safe_date(data.creation_date),
            "expiration_date": safe_date(data.expiration_date),
            "updated_date": safe_date(data.updated_date),
            "status": data.status,
            "name_servers": data.name_servers or [],
            "raw": str(data)
        }
    except Exception as e:
        raise HTTPException(500, str(e))


# IP INTELLIGENCE
@app.get("/api/ip-intel/{ip}")
def ip_intelligence(ip: str):
    if not valid_ip(ip):
        raise HTTPException(400, "Invalid IP address")

    address = ipaddress.ip_address(ip)

    if not address.is_global:
        raise HTTPException(400, "Public IP address required")

    try:
        response = requests.get(
            f"https://ipwho.is/{ip}",
            timeout=10
        )
        data = response.json()

        if not data.get("success", False):
            raise HTTPException(404, "IP information not available")

        return {
            "ip": ip,
            "country_name": data.get("country"),
            "country_code": data.get("country_code"),
            "region": data.get("region"),
            "city": data.get("city"),
            "postal": data.get("postal"),
            "timezone": data.get("timezone", {}).get("id"),
            "latitude": data.get("latitude"),
            "longitude": data.get("longitude"),
            "org": data.get("connection", {}).get("org"),
            "isp": data.get("connection", {}).get("isp")
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, str(e))


# SUBDOMAIN SCANNER
@app.get("/api/subdomains/{domain}")
def subdomain_scanner(domain: str):
    if not valid_domain(domain):
        raise HTTPException(400, "Invalid domain")

    labels = [
        "www", "mail", "ftp", "api", "dev",
        "test", "admin", "blog", "shop", "portal",
        "vpn", "webmail", "staging", "app", "cdn",
        "ns1", "ns2", "support", "m", "secure"
    ]

    found = []

    for label in labels:
        hostname = f"{label}.{domain}"

        try:
            result = socket.gethostbyname(hostname)
            found.append({
                "hostname": hostname,
                "ip": result
            })
        except socket.gaierror:
            continue

    return {
        "domain": domain,
        "total": len(found),
        "subdomains": found,
        "message": "Wordlist-based DNS lookup completed"
    }


# REVERSE DNS
@app.get("/api/reverse-dns/{ip}")
def reverse_dns(ip: str):
    if not valid_ip(ip):
        raise HTTPException(400, "Invalid IP address")

    try:
        hostname, aliases, addresses = socket.gethostbyaddr(ip)

        return {
            "ip": ip,
            "hostname": hostname,
            "aliases": aliases,
            "addresses": addresses,
            "status": "success"
        }
    except socket.herror:
        return {
            "ip": ip,
            "hostname": None,
            "status": "no_ptr_record",
            "message": "No reverse DNS record found"
        }
    except Exception as e:
        raise HTTPException(500, str(e))
