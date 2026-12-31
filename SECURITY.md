# Security policy

## Supported versions

Security fixes are intended for the latest version on the default branch.

## Reporting a vulnerability

Please do not report exploitable vulnerabilities in a public issue. Use GitHub's private vulnerability reporting or security advisory feature for this repository if it is enabled. Include the affected version or commit, impact, and concise reproduction details. Avoid including real credentials or other people's data.

If private reporting is unavailable, contact the maintainer through a private channel linked from the maintainer's GitHub profile before sharing technical details publicly.

## Security notes

- Tool operations are designed to run in the user's browser; the project does not define an application server or transmit tool input.
- Password and UUID generation use the Web Crypto API. Do not replace these with `Math.random()`.
- Markdown preview content is sanitized with DOMPurify before insertion into the document; images are removed so previewing Markdown cannot trigger third-party image requests.
- Regex tests run in a disposable Web Worker with an execution timeout, an input-size limit, and a match-count limit.
- This project is provided without warranties. Review the code and your browser environment before using it with sensitive information.
