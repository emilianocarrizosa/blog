---
title: "Taking the Visitors Center training app offline"
date: 2026-12-26T12:00:00-05:00
category: Tech
---
I built a training simulator for the Public Safety Visitors Center at Hunter College. The first version was a web app. A web app needs hosting, upkeep and an online presence to secure. My supervisor would be the one running it, and she needed to start training people soon.

So it became an offline desktop app. That was simpler for her and left a smaller attack surface. The records still sit on the workstations, so the database is encrypted.

It has a cost. Each workstation keeps its own records, so there is no single view of everyone's progress.

About this project: [Hunter Visitors Center Training Simulator](/projects/#simulator)
