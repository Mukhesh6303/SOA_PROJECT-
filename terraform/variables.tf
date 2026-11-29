variable "aws_region" {
  description = "AWS region to deploy resources in"
  type        = string
  default     = "us-east-1"
}

variable "environment" {
  description = "Deployment environment name"
  type        = string
  default     = "production"
}

variable "instance_type" {
  description = "EC2 instance type for Precision Auto (t3.medium or t3.large recommended for microservices)"
  type        = string
  default     = "t3.medium"
}

variable "key_name" {
  description = "Name of existing AWS EC2 Key Pair for SSH access"
  type        = string
}

variable "ssh_allowed_cidr" {
  description = "CIDR block permitted for SSH management access (restrict to your IP)"
  type        = string
  default     = "0.0.0.0/0"
}

variable "volume_size_gb" {
  description = "Root EBS storage volume size in GB"
  type        = number
  default     = 30
}
