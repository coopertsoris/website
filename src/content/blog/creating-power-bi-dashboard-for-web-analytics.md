---
title: Creating Power BI dashboard for web analytics
author: Cooper Tsoris
datePublished: November 23, 2026
dateModified: ''
publicOrPrivate: private
---

![Screenshot of Power BI Desktop](/images/power-bi-screenshot.png)

This article explains how I built a Power BI dashboard that displays analytics data collected via an API call to a self-hosted Plausible Analytics instance on a VPS (Virtual Private Server).

Problems I wish to solve:

- Plausible cannot display custom events meaningfully because of the type of data being collected. For example, how long a user's mouse stays inside an element. 
<figure><img src="/images/plausible-dashboard.png" alt="Screenshot of Plausible Dashboard" title="Plausible Dashboard"><figcaption>Example from Plausible Dashboard</figcaption></figure> 
- Data is hidden under various menus, dropdowns, etc.
- Cannot calculate custom metrics.
    - For example: `Percent Visitors ``Experiencing a`` 404 Error = (Unique Visitors Experiencing a 404 / Total Unique Visitors) * 100`

![Screenshot of Power Query](/images/power-query.png)
