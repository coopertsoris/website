---
title: Creating Power BI dashboard for Plausible Analytics via REST API
description: How I built a Power BI dashboard using Plausible Analytics data pulled via API requests and Power Query.
author: Cooper Tsoris
datePublished: November 10, 2026
dateModified: ''
tags:
  - Power BI
  - Plausible Analytics
  - Power Query
  - Data Visualization
publicOrPrivate: public
---

![Screenshot of Power BI Desktop](/images/power-bi-screenshot.png)

This article explains how I built a Power BI dashboard that displays analytics data collected via an API call to a self-hosted Plausible Analytics instance on a VPS (Virtual Private Server).

## Skills Learned

- Power BI
    - Power Query M
    - Power BI Visuals
        - Using DAX for color (ex., if 404 Error Rate >= .25, setting the gauge color to red)
    - DAX

## Challenges

- Plausible cannot display custom events meaningfully because of the type of data being collected. For example, how long a user's mouse stays inside an element. 

    - This can be easily solved in Power BI by taking the average of the durations and making it into a single "measure" called `AvgDurationMouseInElement` which can then be displayed in a visual.

  <figure><img src="/images/plausible-dashboard.png" alt="Screenshot of Plausible Dashboard" title="Plausible Dashboard"><figcaption>Example from Plausible Dashboard</figcaption></figure>

- Data is hidden under various menus, dropdowns, etc.
- Cannot calculate custom metrics.
    - For example: `Percent Visitors Experiencing a 404 Error = (Unique Visitors Experiencing a 404 / Total Unique Visitors) * 100`
    - Data is difficult to visualize.
        - This is a problem that matters a lot to me; most of the data is displayed on the Plausible dashboard in a table, which is not the easiest way to visualize it or spot trends.
            - One thing I am particularly happy with is that I could take the user's entry-point URL (for example, "/" for the home page) and exit-point URL (for example, "/about" for the about page) and visualize it in a Sankey chart.

              ![Screenshot of Sankey Chart](/images/sankey-chart.png)

Plausible comes with an API, so it was easy to upload this data to Power BI. Using Power Query, I can gather any type of data I want through Power BI, format it into any visual I want, or perform calculations. Since Power BI is a Microsoft product, I can also easily set up Power Automate flows, for example, a flow that sends me a Microsoft Teams message when the 24-hour 404 rate is greater than a set point, which would signal a possible problem with the website.

## How It Works

![Structure of API](/images/diagram.jpg)

![Screenshot of Power Query](/images/power-query.png)

The general query is a reusable function written in Power Query M. This makes it so I can make separate Power Queries for a certain data point. The idea is that the data is easier to work with because it's not buried in a massive query.

Example of a query that gathers data on visitors' operating systems from the last 28 days:

```plain
let
    Source = PlausibleQuery([
        site_id = "tsoris.com",
        date_range = "28d",
        metrics = {"visitors", "visits", "pageviews", "percentage"},
        dimensions = {"visit:os"}
    ])
in
    Source
```

This is the whole query because `PlausibleQuery` handles the actual API request and converts the JSON data provided from the API into a table that can be used in Power BI.

## Conclusion

I believe this project was successful because I learned more about Power BI and met the goals I set.

_Note: The screenshots of the dashboard contained in this post do not contain real user data._
