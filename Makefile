JEKYLL = bundle exec jekyll

# Jekyll compiles the Sass (css/main.scss + _sass/) itself, so there is no separate CSS step.

# Default target
all: build

# Build the site into _site/
build:
	$(JEKYLL) build

# Local preview at http://localhost:4000, rebuilding (including the CSS) whenever a file changes
serve:
	$(JEKYLL) serve --livereload

# Clean output
clean:
	rm -rf _site .jekyll-cache css/main.css css/main.css.map

.PHONY: all build serve clean
