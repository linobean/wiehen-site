# wiehen.com

Simple static site for wiehen.com, currently deployed via nginx on a DigitalOcean droplet.

## Structure

```
index.html                   Homepage (floating nav, hero with illustration, about, focus areas, contact)
css/style.css                 Homepage styling — auto light/dark based on system preference (hero stays light)
files/                       CV linked from the nav (replace the PDF and update the link in index.html)
privacy.html                 Privacy policy (update it when tracking, hosting or email providers change)
impressum.html               Impressum (legal notice required for German business sites)
js/analytics.js              PostHog analytics and session replay, loaded only with consent
images/hero-reading.png      Homepage hero illustration
images/logo.png              W logo in the homepage nav
```

The Kindle Living site (kindleliving.com) lives in its own repo, `linobean/Kindle-living-site`.

No build step, no dependencies (Google Fonts is the only external resource, loaded via CSS `@import`).

## Local preview

Just open `index.html` in a browser, or run a quick local server:

```bash
python3 -m http.server 8000
```

## Deploying to the droplet

The droplet serves this from `/var/www/wiehen.com`. To deploy after pushing changes to GitHub:

```bash
ssh lino@165.227.172.218
cd /var/www/wiehen.com
git pull
```

### First-time setup on the droplet (only needed once)

If `/var/www/wiehen.com` isn't already a git repo (`git status` there says "not a git repository"):

```bash
ssh lino@165.227.172.218

# 1. Move the current site aside instead of deleting it (keeps it as a backup)
sudo mv /var/www/wiehen.com /var/www/wiehen.com.old

# 2. Clone the repo into place and give it to the lino user
sudo git clone https://github.com/linobean/wiehen-site.git /var/www/wiehen.com
sudo chown -R lino:lino /var/www/wiehen.com

# 3. Bring back the Mallory web fonts (git-ignored, so the clone doesn't include them)
mkdir -p /var/www/wiehen.com/fonts
cp -r /var/www/wiehen.com.old/fonts/mallory /var/www/wiehen.com/fonts/
```

Check https://wiehen.com, then delete the backup once you're happy: `sudo rm -rf /var/www/wiehen.com.old`.

After that, every future update is just a `git pull` on the server following a `git push` from wherever you're editing.

### Mallory fonts

`fonts/mallory/` holds licensed Frere-Jones Type web fonts. The licence forbids distributing them, and this repo is public, so the folder is git-ignored. They live only on your Mac and on the server; if the server is ever rebuilt, copy them up again with
`scp -r fonts/mallory lino@165.227.172.218:/var/www/wiehen.com/fonts/`.
