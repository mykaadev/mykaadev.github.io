# frozen_string_literal: true

# Makes the moon engine's pages from its own documentation, so nothing is written twice:
#   Engine/Docs/Guides     ->  /moon/guides/     and a page for each guide
#   Engine/Docs/Technical  ->  /moon/technical/  and a page for each topic
# The deploy puts a copy of the engine in _moon; a preview can name another with MOON_ROOT.
# Without one, the site builds without these pages.

module Jekyll
  class MoonDocs < Generator
    safe true
    priority :high

    SECTIONS = [
      { "id" => "guides", "folder" => "Guides", "title" => "Guides", "phase" => "crescent",
        "line" => "Short steps, in order, from the first build to your own game." },
      { "id" => "tour", "title" => "Tour", "phase" => "half",
        "line" => "A walk through the engine's real source code, starting at main()." },
      { "id" => "technical", "folder" => "Technical", "title" => "Technical", "phase" => "gibbous",
        "line" => "How each part of the engine works, to look things up." }
    ].freeze
    LINK = /(!?)\[([^\]]*)\]\(([^)\s]+)\)/
    FENCE = /\A\s*(```|~~~)/

    def generate(site)
      @site = site
      @root = File.join(ENV["MOON_ROOT"] || File.join(site.source, "_moon"), "Engine", "Docs")
      @urls = { "README.md" => "/moon/", "Tour/README.md" => "/moon/tour/" }
      sections = SECTIONS.reject { |section| section["folder"] && pages_of(section).empty? }
      site.data["moon"] = { "sections" => sections }
      unless File.directory?(@root)
        Jekyll.logger.warn("[moon_docs] There is no engine at '#{@root}', so its guides and technical pages are left out.")
        return
      end

      written = sections.select { |section| section["folder"] }
      written.each { |section| pages_of(section).each { |name| @urls["#{section['folder']}/#{name}"] = "/moon/#{section['id']}/#{slug(name)}/" } }
      @lines = lines_of_readme
      written.each { |section| add_section(section) }
      add_images
    end

    private

    def pages_of(section)
      folder = File.join(@root, section["folder"])
      names = File.directory?(folder) ? Dir.children(folder).select { |name| name.end_with?(".md") && name != "README.md" } : []
      names.sort_by { |name| name =~ /\A\d/ ? name : title_of(section, name).downcase }
    end

    def read(path)
      File.read(File.join(@root, path), encoding: "UTF-8")
    end

    def title_of(section, name)
      read("#{section['folder']}/#{name}")[/^# (.+)$/, 1].to_s.strip.sub(/\A\d+\. /, "")
    end

    # 06-YourFirstBehavior.md is your-first-behavior
    def slug(name)
      name.sub(/\.md\z/, "").sub(/\A\d+-/, "").gsub(/([a-z0-9])([A-Z][a-z])/, '\1-\2').gsub(/([a-z])([A-Z])/, '\1-\2')
          .gsub(/([A-Z])([A-Z][a-z])/, '\1-\2').downcase
    end

    # The README's tables say in a line what each page is for: the cell that is not the link nor a number
    def lines_of_readme
      read("README.md").each_line.with_object({}) do |row, lines|
        path = row[/\]\(([^)#]+\.md)\)/, 1]
        next unless row.start_with?("|") && path

        cells = row.strip.delete_prefix("|").delete_suffix("|").split("|").map(&:strip)
        lines[path] ||= cells.reject { |cell| cell.include?("](") || cell.match?(/\A\d+\z/) }.first
      end
    end

    def add_section(section)
      folder = section["folder"]
      entries = pages_of(section).map do |name|
        line = @lines["#{folder}/#{name}"].to_s.gsub(/[`*]/, "")
        { "title" => title_of(section, name), "url" => @urls["#{folder}/#{name}"], "name" => name,
          "line" => line.empty? ? "" : line[0].upcase + line[1..], "number" => name[/\A\d+/].to_i }
      end
      add_page("moon/#{section['id']}", "", "layout" => "moon_section", "hero_include" => "site/moon_section_hero.html", "title" => section["title"], "section" => section,
                                            "entries" => entries, "meta_description" => "moon, a game engine: #{section['line']}")
      entries.each_with_index do |entry, index|
        add_page(entry["url"].delete_prefix("/").chomp("/"), body("#{folder}/#{entry['name']}"),
                 "layout" => "moon_doc", "title" => entry["title"], "section" => section, "number" => entry["number"],
                 "previous_doc" => index.positive? ? entries[index - 1] : nil, "next_doc" => entries[index + 1],
                 "meta_description" => entry["line"].empty? ? section["line"] : entry["line"])
      end
    end

    def add_page(folder, content, data)
      page = PageWithoutAFile.new(@site, @site.source, folder, "index.md")
      page.content = content
      page.data.merge!({ "render_with_liquid" => false, "page_styles" => ["/library/moon/moon.css", "/library/moon/splash.css"],
                         "nav" => "projects", "show_contact" => false, "og_image" => "/resources/images/projects/moon/card.jpg" }, data)
      @site.pages << page
    end

    # The page without its title and its line of next and previous links, which the layout shows
    def body(path)
      text = read(path).sub(/^# .+\n/, "").sub(/^\*\*Guide \d+ of \d+\*\*.*\n/, "")
      # GitHub's notes and answers to unfold, as this site's Markdown writes them
      text = text.gsub(/^> \[!(\w+)\]\n> /) { "> **#{Regexp.last_match(1).capitalize}:** " }.gsub(/^<details>$/, '<details markdown="1">')
      fenced = false
      text.each_line.map do |line|
        fenced = !fenced if line.match?(FENCE)
        fenced ? line : line.split(/(`[^`]*`)/).map { |part| part.start_with?("`") ? part : links(part, path) }.join
      end.join
    end

    def links(text, path)
      # A link's words can hold code, so a piece of text can end in the middle of it
      text.gsub(LINK) { "#{Regexp.last_match(1)}[#{Regexp.last_match(2)}](#{target(Regexp.last_match(3), path)})" }
          .gsub(/\A([^\[]*\])\(([^)\s]+)\)/) { "#{Regexp.last_match(1)}(#{target(Regexp.last_match(2), path)})" }
          .gsub(/(<img\b[^>]*?\bsrc=")([^"]+)(")/) { "#{Regexp.last_match(1)}#{target(Regexp.last_match(2), path)}#{Regexp.last_match(3)}" }
    end

    # Where a link of a page goes on the site: another page, a picture, or the file on GitHub
    def target(link, path)
      return link if link.match?(%r{\A(?:[a-z]+:|#|/)})

      file, anchor = link.split("#", 2)
      full = File.expand_path(file, "/Engine/Docs/#{File.dirname(path)}").delete_prefix("/")
      inside = full.delete_prefix("Engine/Docs/")
      url = @urls[inside] || (inside.start_with?("Tour/") && "/moon/tour/")
      url ||= "/moon/docs/#{inside}" if inside.match?(/\.(png|jpe?g|gif|svg)\z/i) && inside != full
      return "https://github.com/mykaadev/moon/blob/main/#{full}" unless url

      "#{@site.config['baseurl']}#{url}#{"##{anchor}" if anchor}"
    end

    # The documentation's pictures go to /moon/docs/
    def add_images
      Dir.glob(File.join(@root, "{Images,Guides/Images,Technical/Images}", "*.{png,jpg,jpeg,gif,svg}")).sort.each do |file|
        folder = File.dirname(file).delete_prefix("#{@root}/")
        @site.static_files << Image.new(@site, @root, folder, File.basename(file))
      end
    end

    class Image < StaticFile
      def destination(dest)
        File.join(dest, "moon", "docs", @dir, @name)
      end

      def url
        "/moon/docs/#{@dir}/#{@name}"
      end
    end
  end
end
