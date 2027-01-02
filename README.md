# arunaprabath.dev

My personal portfolio website, with an automated pipeline that deploys it to GitHub Pages and AWS.

- Live: https://arunaprabath.dev
- Mirror: https://arunaprabath.github.io
- [How it's built](https://arunaprabath.dev/built.html)

## Features

- Plain HTML, CSS and JavaScript, with no framework or build step
- Light and dark themes
- Phone and desktop layouts
- A small built-in terminal (press the backtick key, or use the footer link)
- Experience, projects and research pages, with a downloadable CV

## My part

- Set up the AWS hosting: the S3 bucket, CloudFront distribution and HTTPS certificate
- Set up the IAM admin user, the GitHub OpenID Connect provider and the deploy role
- Registered the domain and configured its DNS records
- Added the workflow and repository variables on GitHub and got the deployment working

I followed guidance from Claude, an AI assistant, which also wrote the site code, the workflow (including the link check) and the IAM policies.

## Architecture

```mermaid
flowchart LR
    A[Commit to main] --> B[GitHub Actions: check links]
    B --> C[GitHub Pages]
    C --> D[Copy to S3]
    D --> E[Clear CloudFront cache]
    F[Visitor] --> G[CloudFront] --> H[(Private S3 bucket)]
```

| Part | Service |
|---|---|
| Source and CI/CD | GitHub and GitHub Actions |
| Storage | Amazon S3 (Sydney), public access blocked |
| Delivery and HTTPS | Amazon CloudFront and AWS Certificate Manager |
| Domain and DNS | Cloudflare |

## Deployment

The workflow is in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). It runs on every push to `main`, and can also be started by hand. It does not run on pull requests, so a broken link is caught after the merge but before anything is deployed.

1. Checks that every local link and file the pages point to exists. A failed check stops the deployment.
2. Deploys to GitHub Pages.
3. Syncs the files to S3 with `aws s3 sync --delete`, which removes files from the bucket that are no longer in the repository.
4. Clears the CloudFront cache.

It uses three repository variables: `AWS_ROLE_ARN`, `AWS_BUCKET` and `AWS_DISTRIBUTION_ID`.

## Security and cost

- GitHub signs in to AWS with OpenID Connect, so no AWS access keys are stored.
- The deploy role is limited to the `main` branch, one bucket and one CloudFront distribution.
- AWS setup is done with an IAM admin user, not the root account. That user has full administrator access, which is more than day-to-day work needs. A more limited user would be better for that.
- A monthly AWS budget sends an email alert.

## Running it locally

```bash
git clone https://github.com/arunaprabath/arunaprabath.github.io.git
cd arunaprabath.github.io
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Making a change

Create a branch, make the change, open a pull request and merge it into `main`.

## Limitations and next steps

- The link check is the only automated test. It checks local files, not external links, HTML validity or page behaviour.
- The link check should also run on pull requests.
- Every push to `main` deploys, with no manual approval.
- There is no automatic rollback. To undo a release, revert the commit and push.
- Day-to-day AWS access should move to a less privileged identity.

## What I learned

- A Free plan AWS account could not register my domain, so I bought it from Cloudflare and kept the hosting on AWS.
- CloudFront keeps serving its cached copy after files change in S3, so the pipeline clears the cache.
