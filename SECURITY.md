# Security

## Reporting a vulnerability

Please do not open a public issue. Use [private vulnerability reporting](https://github.com/licorne26/zeropdf/security/advisories/new) or write to info@zeropdf.org. Describe the problem and how to reproduce it, and leave out private documents.

Only the latest version on `main`, which is what [zeropdf.org](https://www.zeropdf.org) runs, receives fixes.

## What counts

ZeroPDF promises that documents stay on the device. Anything that breaks this promise is a vulnerability, for example:

- document contents, names or metadata being sent anywhere
- a crafted PDF that runs script in the page
- Protect PDF producing files that open without the password

Crashes on damaged files are ordinary bugs. PDF permissions such as "no printing" are only enforced by cooperative viewers; that is a limit of the PDF format.
