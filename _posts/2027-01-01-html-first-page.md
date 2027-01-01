---
title: "HTML basics: Create your first page"
description: "Learn html basics: create your first page with examples and practice."
category: HTML
layout: default
date: 2027-01-01 16:00:00 +0530
level: Beginner
prerequisite: No HTML experience
---

HTML describes the structure of a web page. A browser reads elements such as headings and paragraphs and displays their content.

## Your first document

Save this as index.html and open it in a browser:

~~~html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My learning page</title>
</head>
<body>
  <h1>My learning page</h1>
  <p>I am learning to build for the web.</p>
</body>
</html>
~~~

The title appears in the browser tab. The visible heading and paragraph are inside body. The language attribute helps assistive technology identify the document language. The viewport tag helps mobile browsers size the page.

## Elements and attributes

An element typically has a start tag, content and an end tag, such as <code>&lt;p&gt;Hello&lt;/p&gt;</code>. Attributes supply extra information in the start tag, as in <code>lang="en"</code>. Some elements, including meta, are void elements and do not have end tags.

## Practice

1. Change the page title and heading.
2. Add a second paragraph.
3. Open the file again and check which text appears in the tab and which appears in the page.

<details><summary>Hint</summary><p>Keep the title in head and visible paragraphs in body.</p></details>

Return to the [HTML learning path]({{ '/learn/' | relative_url }}#html).
