# Making Scrucky available on the Wi-Fi

How to run Scrucky on your laptop so everyone on the same Wi-Fi can open it in a browser.

Once it's running, people open:

| Address | What it is |
|---------|------------|
| `http://<your-ip>/scrucky/` | The block editor (`http://<your-ip>/` redirects here) |
| `http://<your-ip>/doc/` | DuckyScript reference for writing your own payloads |

## You need

- Docker Desktop, installed and running
- This repository on your laptop
- Network access for the first build, which downloads Node, nginx and Blockly. After that it works offline.
- On a network that inspects TLS (for example Zscaler): your proxy's root CA as a `.crt` file in `certs/`. See [`certs/README.md`](certs/README.md).

## 1. Build and start

From the repository folder:

```
docker compose up -d --build
```

Check it locally first by opening <http://localhost/scrucky/>.

The container restarts on its own after a reboot (`restart: unless-stopped`).
To stop it: `docker compose down`.

## 2. Find your IP address

Windows: run `ipconfig` and look under **Wireless LAN adapter Wi-Fi** → **IPv4 Address**
(for example `192.168.1.23`).

macOS: `ipconfig getifaddr en0`. Linux: `hostname -I`.

## 3. Open the firewall

Windows needs to accept incoming connections on port 80:

1. Make sure the Wi-Fi is set to **Private**: Settings → Network & Internet → Wi-Fi → *your network* → Network profile type.
2. In an **admin** PowerShell:

   ```powershell
   New-NetFirewallRule -DisplayName "Scrucky" -Direction Inbound -Protocol TCP -LocalPort 80 -Action Allow -Profile Private -RemoteAddress LocalSubnet
   ```

   `-Profile Private` keeps the rule off public networks (hotel, café).
   `-RemoteAddress LocalSubnet` only accepts devices on your own network.

On a company laptop, the firewall may be managed centrally and override this
rule. Check with IT beforehand if you're unsure.

## 4. Share the address

Give people `http://<your-ip>/scrucky/`. A QR code on a slide works well.
Use `http://`, not `https://`.

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Works on `localhost` but not from other devices | Check the firewall rule, and that the Wi-Fi profile is **Private**. |
| Still not reachable from phones/laptops | The Wi-Fi probably has **client isolation**, which guest and corporate networks often do. Use your laptop as a hotspot instead (see below). |
| `port is already allocated` / port 80 in use | Another program is using port 80 (IIS, another web server). In `docker-compose.yml`, change `"80:8080"` to `"8080:8080"`, run `docker compose up -d`, then use `http://<your-ip>:8080/scrucky/` and open port 8080 in the firewall instead. |
| Build fails with `UNABLE_TO_GET_ISSUER_CERT_LOCALLY` | Put your proxy's root CA in `certs/` (see [`certs/README.md`](certs/README.md)). |
| Page loads but stays blank | Use the address with the trailing slash, `/scrucky/`. Hard-refresh with Ctrl+F5. |

### Hotspot fallback

If the Wi-Fi blocks devices from reaching each other:

1. Turn on **Windows Mobile Hotspot**: Settings → Network & Internet → Mobile hotspot.
2. Have people join your hotspot.
3. The address is usually `http://192.168.137.1/scrucky/`. Check with `ipconfig` under "Local Area Connection\* …".
4. The firewall rule must also cover this network. If it's set to *Public*, add `-Profile Private,Public` to the rule, or switch that network to Private.

## Before the workshop

- [ ] Build the day before, on a network with internet access. At the venue it then runs without internet.
- [ ] Run through the checks in "Quick test" below.
- [ ] Test from a phone on the venue's Wi-Fi (or your hotspot) if you can get there early.
- [ ] Have the address ready as a QR code or on a slide.

## Quick test

1. `docker compose ps` shows the container as running.
2. <http://localhost/> lands on `/scrucky/` and the block editor appears.
3. Drag a few blocks: the preview on the right updates.
4. **Export .txt**, then **Import .txt** the same file: the blocks come back.
5. **📖 DuckyScript docs** opens the reference.
6. From another device on the same Wi-Fi: `http://<your-ip>/scrucky/` loads.

## After the session

```powershell
docker compose down
Remove-NetFirewallRule -DisplayName "Scrucky"
```

## Good to know

- Scrucky only serves static files. Nothing is uploaded or stored on your laptop: each person's work stays in their own browser until they use **Export .txt** or **Save Project**.
- The container runs as a non-root user with a read-only filesystem.
- The editor warns before a refresh or closed tab would throw away blocks, but tell participants to **Save Project** now and then.
- After changing the code, rebuild with `docker compose up -d --build`.
- To also get the latest nginx/Node base images (security updates), run `docker compose build --pull` and then `docker compose up -d`.
