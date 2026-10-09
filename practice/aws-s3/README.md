# Lab 01: My first AWS website

Goal: publish two HTML pages using **Amazon S3**, then update and remove them.
This lab is independent of ALFV. It uses no Next.js, database, login, Docker,
Terraform, or AWS access keys. Work in the AWS web console.

```mermaid
flowchart LR
    You[You upload two HTML files] --> Bucket[S3 practice bucket]
    Browser[Visitor's browser] -->|HTTP website endpoint| Bucket
    Bucket -->|HTML page| Browser
```

A **bucket** is a container for files. An **object** is an uploaded file. A
**policy** grants access. An **endpoint** is the address you open in your browser.

## 1. Preview the page

Open `site/index.html` in your browser, or run this from the repository root:

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory practice/aws-s3/site
```

Open http://localhost:8080. Stop the preview with Ctrl+C.
Change the introduction if you want. There is nothing to install or build.

## 2. Create a practice bucket

Sign in to your AWS account. In Billing, create a small budget notification
appropriate to your spending limit. An alert is not a spending cap; don't assume
this exercise is free.

Open **S3 → Create bucket**. Choose a general-purpose bucket in a nearby region.
Give it a unique name, such as `sid-aws-practice-` followed by a random suffix.
Keep ACLs disabled, default S3 encryption, and versioning disabled for this lab.
Create the bucket with public access blocked initially.

## 3. Upload and enable the website

Upload **only** `site/index.html` and `site/404.html` to the bucket root.
Do not upload the repository, environment files, or credentials.

Under **Properties → Static website hosting**, enable hosting. Set the index
document to `index.html` and the error document to `404.html`. Save and note the
website endpoint.

Reference: [AWS S3 website tutorial](https://docs.aws.amazon.com/AmazonS3/latest/userguide/HostingWebsiteOnS3Setup.html).

## 4. Let visitors read these two pages

This is intentionally a public, non-sensitive practice website. Under this
bucket's **Permissions → Block public access → Edit**, disable the two settings
that block public **bucket policies**. Keep the two settings that block public
**ACLs** enabled. Save the change.

Under **Bucket policy**, paste `bucket-policy.example.json`. Replace both
`YOUR_BUCKET_NAME` placeholders with the exact bucket name. Save.

The policy permits reading only the two named pages. It grants no upload,
delete, or bucket-listing permission.

If account-wide or organization settings prohibit public policies, don't change
those wider settings for this lab. Pause here: the alternative is CloudFront
with a private S3 origin, which can be the next exercise.

Reference: [S3 website permissions](https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteAccessPermissionsReqd.html).

## 5. Test and update it

Open the **website endpoint** from Properties, not the object's S3 URL.
S3 website endpoints use **HTTP**, not HTTPS. This lab has no forms or login;
CloudFront will add HTTPS in a later lab.

- Open the homepage in a private browser window to test anonymous access.
- Append `/missing.html` to check the custom error page.
- Change “Version 1” to “Version 2” locally, upload `index.html` again, and refresh.

If access is denied, check the policy's bucket name, public-policy settings,
and exact filenames. If you see old content, do a hard refresh.

Reference: [S3 website endpoints](https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteEndpoints.html).

## 6. Clean up

Select only this practice bucket. Use **Empty** to remove its objects, then
**Delete** the bucket. Verify it is gone. These actions permanently remove the
practice website; your local HTML files remain.

## What you should be able to explain

- How a bucket differs from an object.
- Why uploading a file doesn't automatically make it public.
- What `s3:GetObject` permits and why this policy can't upload files.
- How updating the same object changes the website.
- Why this static website cannot run the ALFV backend.

Next lab: keep S3 private and add CloudFront for HTTPS. After that, learn
containers with a separate tiny app before moving ALFV to ECS.
