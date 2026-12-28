---
title: "Multi-Layer Mobile Device Management"
date: 2025-10-03T12:00:00-05:00
when: "October 2025"
category: Side projects
summary: "A four-layer mobile device management build — EMM, DNS filtering, kernel firewall, and self-healing enforcement."
thumb: "/images/site/sp-android-mdm.png"
thumb_alt: "Four stacked layers: EMM, DNS, Firewall, Enforcement"
rank: 9
redirect_from: ["/android-mdm.html"]
---
## Overview

I built a four-layer mobile device management setup to enforce content and policy in a way that a determined user can’t simply switch off. Most single-layer approaches have an obvious bypass: DNS filtering dies the moment someone turns on a VPN, MDM settings fall to a factory reset, and network filtering stops mattering once the phone leaves the office. So I stacked independent controls at different levels of the system, where each one covers the others’ weak spots.

## The four layers

### 1 · EMM

Locks down developer options, DNS settings, and profile creation at the user level.

### 2 · DNS

Filters content at resolution, with the config protected by the EMM lock above it.

### 3 · Firewall

Kernel-level iptables rules that block beneath the application layer.

### 4 · Enforcement

A watcher that detects rule tampering and restores policy automatically.

## How it holds together

The whole design rests on redundancy — if one layer is bypassed, the rest keep enforcing:

| Layer                    | Mechanism                          | Why it resists bypass                       |
|--------------------------|------------------------------------|---------------------------------------------|
| **EMM (Wizy)**           | Prevents user-level config changes | Blocks developer options and settings edits |
| **DNS (ControlD)**       | Blocks at resolution               | Protected by the EMM DNS lock               |
| **iptables**             | Drops packets in-kernel            | Operates below the app layer                |
| **Enforcement (Termux)** | Restores tampered rules            | Self-healing, no manual intervention        |

Change DNS with a VPN and iptables still drops the packets. Edit the iptables rules and the enforcement script puts them back. Take the phone off the corporate network and local filtering keeps running.

Getting kernel-level rules in place meant rooting the device, which I treated as a security decision in its own right: I downgraded OxygenOS to a version with a compatible boot image, hash-verified that image before flashing, and used Magisk for managed root rather than a free-for-all.

### The honest caveat

Rooting breaks Android’s security model and would be the wrong call in most real deployments — a production fleet should use a non-root MDM. I built it this way to understand the mechanisms commercial platforms hide, and the more useful skill it demonstrates is knowing when a control creates more risk than it removes.

## What I took from it

Single-layer security is a single point of failure, and manual enforcement doesn’t survive contact with real users — the layer that mattered most was the automated one that quietly repairs itself. Building this from the ground up also made the trade-offs in off-the-shelf MDM concrete, which is exactly what makes vendor selection and troubleshooting easier on the job.
