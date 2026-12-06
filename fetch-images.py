#!/usr/bin/env python3
"""
Downloads free stock photos for the Hoopers store from Pexels and writes
images/CREDITS.txt with the photographer for each file.

Why this script: the site needs about 36 photos. Searching and downloading
them one by one takes a long time, and the credits list must be exact.

Usage (Python 3.8+, no extra packages):
  1. Get a free API key at https://www.pexels.com/api/
  2. Run:   python fetch-images.py YOUR_API_KEY
     or set PEXELS_API_KEY and run: python fetch-images.py

Pexels photos are free to use commercially without attribution, but this
script records the photographer anyway, as good practice.

Images are saved only if the file does not exist yet, so you can re-run the
script safely and replace any photo by deleting its file first.
"""

import json
import os
import re
import sys
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.abspath(__file__))
IMAGES = os.path.join(ROOT, "images")
MAIN_JS = os.path.join(ROOT, "main.js")

# Fixed images used by the page templates: (path under images/, search query, orientation)
FIXED_IMAGES = [
    ("hero-basketball-court.jpg", "basketball on polished court dramatic lighting", "landscape"),
    ("basketball-construction.jpg", "basketball close up texture leather", "square"),
    ("about-founder-park.jpg", "young player dribbling basketball outdoor park", "square"),
    ("categories/basketballs.jpg", "row of basketballs", "landscape"),
    ("categories/shoes.jpg", "basketball shoes on court", "landscape"),
    ("categories/jerseys.jpg", "basketball jersey hanging", "landscape"),
    ("categories/training.jpg", "basketball training cones court", "landscape"),
    ("categories/hoop.jpg", "basketball hoop backboard wall", "landscape"),
    ("categories/care.jpg", "basketball pump needle", "landscape"),
    ("team/team-1.jpg", "smiling woman portrait sports", "square"),
    ("team/team-2.jpg", "basketball coach portrait gym", "square"),
    ("team/team-3.jpg", "man portrait warehouse smiling", "square"),
]


def read_products():
    """Reads each product's image path and imageSearchTerm from main.js."""
    with open(MAIN_JS, encoding="utf-8") as handle:
        source = handle.read()
    products = []
    # Each product is on one line in the PRODUCTS array
    for line in source.splitlines():
        if 'imageSearchTerm' not in line:
            continue
        match = re.search(r'image: "images/([^"]+)"', line)
        term = re.search(r'imageSearchTerm: "([^"]+)"', line)
        if match and term:
            products.append((match.group(1), term.group(1), "landscape"))
    return products


def pexels_search(api_key, query, orientation):
    params = urllib.parse.urlencode({
        "query": query,
        "per_page": 5,
        "orientation": orientation,
    })
    request = urllib.request.Request(
        f"https://api.pexels.com/v1/search?{params}",
        headers={"Authorization": api_key, "User-Agent": "hoopers-store-script"},
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        data = json.loads(response.read().decode("utf-8"))
    return data.get("photos", [])


def download(url, destination):
    request = urllib.request.Request(url, headers={"User-Agent": "hoopers-store-script"})
    with urllib.request.urlopen(request, timeout=60) as response, open(destination, "wb") as out:
        out.write(response.read())


def main():
    api_key = (sys.argv[1] if len(sys.argv) > 1 else os.environ.get("PEXELS_API_KEY", "")).strip()
    if not api_key:
        print("Missing API key. Run: python fetch-images.py YOUR_API_KEY")
        sys.exit(1)

    jobs = FIXED_IMAGES + read_products()
    credits = []
    failures = []

    for relative_path, query, orientation in jobs:
        destination = os.path.join(IMAGES, relative_path)
        os.makedirs(os.path.dirname(destination), exist_ok=True)

        if os.path.exists(destination):
            print(f"skip   {relative_path} (already exists)")
            continue

        try:
            photos = pexels_search(api_key, query, orientation)
            if not photos:
                raise RuntimeError("no results")
            photo = photos[0]
            download(photo["src"]["large"], destination)
            credits.append((relative_path, photo["photographer"], photo["url"], query))
            print(f"saved  {relative_path}  by {photo['photographer']}")
        except Exception as error:  # keep going so one miss does not stop the rest
            failures.append((relative_path, str(error)))
            print(f"FAILED {relative_path}: {error}")

    # Write (or append to) the credits file so attribution stays accurate
    credits_path = os.path.join(IMAGES, "CREDITS.txt")
    with open(credits_path, "a", encoding="utf-8") as handle:
        if credits:
            handle.write("\nImage credits (Pexels, free to use)\n")
            handle.write("=" * 40 + "\n")
            for path, photographer, url, query in credits:
                handle.write(f"{path}\n  Photographer: {photographer}\n  Source: {url}\n  Search: {query}\n\n")

    print(f"\nDone. {len(credits)} saved, {len(failures)} failed.")
    if failures:
        print("Re-run the script to retry the failed files, or add them by hand.")


if __name__ == "__main__":
    main()
