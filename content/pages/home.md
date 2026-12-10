---
layout: home
title: Micael Silva
nav: home
permalink: /
page_styles: [/library/moon/splash.css]
meta_description: Personal portfolio and blog of Micael Silva (mykaa) about game development.
---

<div id="index-about">
  <div id="index-bio">
    <p>Hi, I'm <strong>Micael Silva</strong> aka <span class="mykaa">mykaa</span>.</p>
    <p>I'm a <strong>Tools Programmer</strong> working at <a target="_blank" href="https://saber.games/">Saber Interactive</a> with 5 years of professional experience, or 11 years if you count my personal projects. I focus on game programming, tools development and user experience.</p>
    <p>I'm game design enthusiast and a passionate learner, always exploring new ideas.</p>
    <p>I work on several hobby projects as a way to learn new things.</p>
  </div>
</div>

{% include site/moon_banner.html %}

<div class="index-section">
  <h2>Contact</h2>
  <p>To contact me you can check out the <a href="{{ '/about.html' | relative_url }}">About</a> page.</p>
</div>
<div class="index-section guestbook-section">
  <h2>Guestbook</h2>
  {% include site/giscus.html
    mapping='specific'
    term='Guestbook'
    section_class='discussion-section discussion-section-guestbook'
    show_setup_hint=true %}
</div>
