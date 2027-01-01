---
title: "HTML links and lists"
description: "Learn html links and lists with examples and practice."
category: HTML
layout: default
date: 2027-01-01 16:00:00 +0530
level: Beginner
prerequisite: HTML document and elements
---

## Link to another page

~~~html
<a href="https://www.example.com/">Visit an example site</a>
~~~

The href attribute contains the destination; the text between the tags describes the link. A relative link such as <code>href="about.html"</code> points to a file relative to the current page.

## Create a list

~~~html
<h2>Study plan</h2>
<ol>
  <li>Read the lesson</li>
  <li>Try the example</li>
  <li>Review your result</li>
</ol>
~~~

Use ol when order matters and ul for an unordered list. Each list item is an li element.

## Practice

1. Add an unordered list of three technologies.
2. Add a descriptive link to a page you created locally.
3. Use a keyboard to reach the link and press Enter.

<details><summary>Example solution</summary>

~~~html
<ul>
  <li>HTML</li>
  <li>CSS</li>
  <li>JavaScript</li>
</ul>
<a href="about.html">Read about this site</a>
~~~

</details>

Return to the [HTML learning path]({{ '/learn/' | relative_url }}#html).
