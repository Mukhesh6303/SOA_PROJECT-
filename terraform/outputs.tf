output "instance_id" {
  description = "EC2 Instance ID"
  value       = aws_instance.precision_app.id
}

output "public_ip" {
  description = "Public Elastic IP address of the Precision Auto instance"
  value       = aws_eip.precision_eip.public_ip
}

output "public_dns" {
  description = "Public DNS name of the instance"
  value       = aws_instance.precision_app.public_dns
}

output "application_url" {
  description = "HTTP Application URL"
  value       = "http://${aws_eip.precision_eip.public_ip}"
}

output "ssh_command" {
  description = "Command to SSH into the instance"
  value       = "ssh -i path/to/${var.key_name}.pem ubuntu@${aws_eip.precision_eip.public_ip}"
}
