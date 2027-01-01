---
title: "HTML forms and labels"
description: "Learn html forms and labels with examples and practice."
category: HTML
layout: default
date: 2027-01-01 16:00:00 +0530
level: Beginner
prerequisite: Elements and attributes
---

Forms collect user input. This example demonstrates markup; it does not send data to a server.

~~~html
<form>
  <label for="learner-name">Your name</label>
  <input id="learner-name" name="name" type="text" required>
  <button type="submit">Continue</button>
</form>
~~~

The label's for value matches the input's id, giving the field an accessible name. The name attribute identifies the submitted value. Required asks the browser to check that a value is present; a real application must also validate on its server.

## Try it

1. Save a complete HTML document with the form inside body.
2. Select the label and check that the text field receives focus.
3. Submit it empty in a browser, then enter a name. The example has no server-side processing.
4. Add a label and an email input with a unique id and name.

<details><summary>Example email field</summary>

~~~html
<label for="learner-email">Email</label>
<input id="learner-email" name="email" type="email">
~~~

</details>

Return to the [HTML learning path]({{ '/learn/' | relative_url }}#html).
