# heartEyedGirl

> ⚠️ **Intentionally vulnerable application. For local security training only. Do not deploy this anywhere reachable from the internet.**

A small, deliberately insecure REST API built for practising web application testing — and, more importantly, for practising the fix that comes afterwards. Tho the strengthen applications are available too.

Part of the [`greenEyedGirl`](#the-naming) series.

---

# Legal Information

As mentioned, this is vulnerable application deploying this will cause you to go bankrupt in seconds. So please never use the stoneEyedGirl applications at all. Just have fun, pentest all you want this is a free playground for beginner hackers. But please set the environment up in the local server. **VERY VERY VERY VERY IMPORTANT: DO NOT FORGET TO TURN OFF THE SERVER AFTER YOU ARE DONE. SOME SERVER MAY CONTAIN RCE WHICH COULD LEAD YOU TO COMPROMIMSED PC**

---

## Why "heartEyedGirl"

Vulnerabilities are rarely failures of intelligence. Nobody writes insecure code because they don't understand security. They write it because it was convenient, because it was late, because the shortcut worked and nothing complained.

Heart over mind. Not stupidity — humanity.

This project takes that literally. The code here was **not** written to be vulnerable. It was written the way a developer writes when they are thinking about features rather than adversaries. Whatever weaknesses exist are the ones that arrived on their own.

The hardened counterpart is `stoneEyedGirl` — the same application after the mind has gone back over what the heart wrote.

---

## What this is

An Express + SQLite API with authentication, user profiles, and per-user saved data. No frontend: every endpoint is exercised directly with `curl`, Burp Repeater, or any HTTP client.

There is no frontend on purpose. The interesting behaviour lives in the API, and testing it directly is closer to how the work is actually done.

## What this is not

- Not a CTF. There are no flags and no scoreboard.
- Not a checklist. This README deliberately does **not** list which vulnerabilities are present — see [Deliberate omission](#deliberate-omission).
- Not production code, and not an example of how to build anything.

---

## Setup

```bash
git clone https://github.com/Abiral-Karmacharya/greenEyedGirl.git
cd greenEyedGirl/heartEyedGirl

npm install
npm start        # http://localhost:3000
```

**Bind to localhost only.** The default configuration does this. Do not change it.

<!-- ### Test accounts

| Username | Password      | Role  |
| -------- | ------------- | ----- |
| `alice`  | `password123` | user  |
| `admin`  | `admin123`    | admin |

Both are seeded by `npm run seed`. Reset at any time by deleting the database file and re-running it. -->

## How to use this

The value is in the whole loop, not the first step.

**1. Test it.** Work through the API methodically as you would any target. Map the endpoints, understand the authentication and authorisation model, then probe the boundaries.

**2. Document what you find.** Write each finding up properly — reproduction steps, a CVSS v3.1 vector, a CWE mapping, and an impact statement written for someone who is not a security specialist. The reporting is the part worth practising.

**3. Then fix it.** This is the step most labs skip and the one that teaches the most. For each finding, write the actual patch — not "add input validation" but the specific line that closes it.

Step 3 is what makes a remediation recommendation credible later. Once you have implemented a fix, you know whether you are asking a developer for ten minutes or a refactor.

### Deliberate omission

There is no vulnerability list in this repository.

Publishing one would turn the exercise into a scavenger hunt: you would confirm known bugs rather than discover unknown ones, and you would learn nothing about your own blind spots. Find them, then check your findings against the diff in `stoneEyedGirl`.

---

## The naming

Repositories in this series are named `<colour>EyedGirl` for the broad category, and the projects inside them `<thing>EyedGirl` for the specific artefact.

|                 |                                     |
| --------------- | ----------------------------------- |
| `greenEyedGirl` | Learning and lab material           |
| `redEyedGirl`   | Offensive tooling                   |
| `heartEyedGirl` | This project — written by the heart |
| `stoneEyedGirl` | The same application, hardened      |

---

## Responsible use

This repository exists to help people learn to secure software. The techniques it teaches apply only to systems you own or have written authorisation to test.

Testing a system without permission is unlawful in most jurisdictions regardless of intent, and reporting afterwards does not make it lawful. If you want live targets, use a vulnerability disclosure programme with a published scope and a safe harbour statement.

---

## Licence

MIT — see [`LICENSE`](LICENSE).

Built by [Abiral Karmacharya](https://github.com/Abiral-Karmacharya) while studying BSc (Hons) Ethical Hacking and Cyber Security.
