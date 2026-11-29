# Precision Auto - Terraform Infrastructure Provisioning

This directory contains Terraform scripts to provision an AWS EC2 Ubuntu Server instance and security group to host the Precision Auto microservices stack.

## Architecture

- **AWS EC2 Instance**: `t3.medium` (or `t3.large`), Ubuntu 24.04 LTS Noble, 30 GB gp3 encrypted EBS.
- **Security Group**:
  - `22` (SSH) - Restricted to administrator CIDR.
  - `80` (HTTP) - Open to Internet for Nginx frontend and reverse-proxied API.
  - `443` (HTTPS) - Open to Internet for TLS/SSL traffic.
  - No internal microservices (ports 2004-2007, 8080, 8761) or PostgreSQL (port 5432) are exposed to the public Internet.
- **Elastic IP (EIP)**: Persistent static IPv4 address for your application.
- **Automated User Data**: Installs Docker CE and Docker Compose plugin on first boot.

## Estimated Cost (AWS us-east-1)

- `t3.medium` (2 vCPU, 4 GiB RAM): ~$0.0416/hour (~$30/month)
- 30 GB gp3 EBS Volume: ~$2.40/month
- Elastic IP: Free while attached to a running instance
- **Total estimated cost**: ~$33/month

> [!IMPORTANT]
> Do NOT execute `terraform apply` without explicit approval and budget alignment.

## Usage Instructions

### 1. Prerequisites
- AWS CLI installed and configured with credentials:
  ```bash
  aws configure
  ```
- Terraform CLI installed (version >= 1.5.0).
- An existing AWS EC2 Key Pair created in your chosen region.

### 2. Initialization
```bash
terraform init
```

### 3. Validation
```bash
terraform validate
```

### 4. Planning (Dry Run)
```bash
terraform plan -var="key_name=your-key-pair-name" -var="ssh_allowed_cidr=YOUR_PUBLIC_IP/32"
```

### 5. Provisioning (Requires Approval)
```bash
terraform apply -var="key_name=your-key-pair-name" -var="ssh_allowed_cidr=YOUR_PUBLIC_IP/32"
```

### 6. Post-Provisioning Deployment
Once Terraform finishes, it outputs the `public_ip`. Deploy Precision Auto using:
```bash
ssh -i your-key.pem ubuntu@<PUBLIC_IP>
git clone <YOUR_REPO_URL> precision-auto
cd precision-auto
cp .env.example .env
# Fill in production secrets in .env
./deploy/deploy.sh
```

### 7. Destruction
To clean up all AWS resources and stop billing:
```bash
terraform destroy -var="key_name=your-key-pair-name"
```
