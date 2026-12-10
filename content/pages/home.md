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

<div class="index-section home-now">
  <h2>Now building</h2>
  <div class="home-feature">
    <a class="project-card" href="{{ '/moon/' | relative_url }}" aria-label="moon, a game engine">
      <span class="project-card-image moon-splash moon-splash-card" data-moon-splash="card" aria-hidden="true"></span>
    </a>
    <div>
      <h3>moon</h3>
      <p>A game engine for 2D and 3D games that I'm writing from scratch in C++, with its own editor and renderer. You can read its guides, or take a tour of its source code.</p>
      <div class="project-links">
        <a class="project-link" href="{{ '/moon/' | relative_url }}">Explore moon</a>
        <a class="project-link" href="{{ site.discord_url }}" target="_blank" rel="noopener">Join the Discord</a>
      </div>
    </div>
  </div>
</div>

{% assign projects = site.pages | where_exp: "p", "p.path contains 'content/projects/'" | where_exp: "p", "p.name != '_README.md'" | where_exp: "p", "p.name != 'moon.html'" | sort: "date" | reverse %}
{% assign articles = site.pages | where_exp: "p", "p.path contains 'content/articles/'" | where_exp: "p", "p.date" | where_exp: "p", "p.name != '_articleTemplate.md'" | where_exp: "p", "p.name != '_README.md'" | where_exp: "p", "p.name != '_MarkdownTest.md'" | sort: "date" | reverse %}
<div class="index-section home-lists">
  <div>
    <div class="home-head"><h2>Projects</h2><a href="{{ '/projects/' | relative_url }}">All</a></div>
    {% for item in projects limit: 2 %}{% include site/home_row.html url=item.url title=item.title image=item.thumbnail %}{% endfor %}
    {% include site/home_row.html url="/plugins/" title="Plugin vault" image="/resources/images/common/NSVault.png" fit="contain" %}
  </div>
  <div>
    <div class="home-head"><h2>Articles</h2><a href="{{ '/articles/' | relative_url }}">All</a></div>
    {% for item in articles limit: 3 %}{% include site/home_row.html url=item.url title=item.title image=item.thumbnail %}{% endfor %}
  </div>
</div>

<div class="index-section guestbook-section">
  <h2>Guestbook</h2>
  {% include site/giscus.html
    mapping='specific'
    term='Guestbook'
    section_class='discussion-section discussion-section-guestbook'
    show_setup_hint=true %}
</div>

<script defer src="{{ '/library/moon/splash.js' | relative_url }}?v={{ site.time | date: '%s' }}"></script>
