variable "aws_region" {
  description = "AWS region for the private S3 bucket. CloudFront is global."
  type        = string
  default     = "us-west-2"
}

variable "project_name" {
  description = "Short name used in AWS resource names and tags."
  type        = string
  default     = "aws-static-lab"

  validation {
    condition     = can(regex("^[a-z0-9-]{3,20}$", var.project_name))
    error_message = "Use 3 to 20 lowercase letters, numbers, or hyphens."
  }
}

variable "bucket_prefix" {
  description = "Globally unique S3 name prefix; Terraform adds a random suffix."
  type        = string
  default     = "aws-static-lab"

  validation {
    condition     = can(regex("^[a-z0-9][a-z0-9-]{1,35}[a-z0-9]$", var.bucket_prefix))
    error_message = "Use 3 to 37 lowercase letters, numbers, or hyphens; start and end with a letter or number."
  }
}

variable "cloudfront_price_class" {
  description = "CloudFront edge locations to include. PriceClass_100 is a lower-cost global starting point."
  type        = string
  default     = "PriceClass_100"

  validation {
    condition     = contains(["PriceClass_100", "PriceClass_200", "PriceClass_All"], var.cloudfront_price_class)
    error_message = "Choose PriceClass_100, PriceClass_200, or PriceClass_All."
  }
}
