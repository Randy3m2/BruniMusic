# Deploy BruniMusic on Oracle Cloud (Ubuntu)

## 1. Create the instance
Visit https://www.oracle.com/cloud/free/ and create an account. Select an Always Free eligible VM.Standard.A1.Flex instance in your home region. Suggested: 1 OCPU / 6 GB RAM, Ubuntu 24.04 ARM64, default boot volume (within free allowance), public IP and SSH key. Check the cost estimate and Always Free label before creation; don't upgrade to paid just to get capacity. Free capacity is not guaranteed and idle instances can be reclaimed. https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm

Keep inbound SSH TCP 22 restricted to your IP if possible. Do not expose Lavalink port 2333; the provided Compose file has no published ports. Keep standard outbound HTTPS and Discord voice UDP available. Store your private SSH key locally (not in this folder).

## 2. Install Docker on the VM
Connect from PowerShell: `ssh -i "C:\path\to\private.key" ubuntu@PUBLIC_IP`
Follow https://docs.docker.com/engine/install/ubuntu/ (official apt repository; install docker-ce, docker-ce-cli, containerd.io, docker-buildx-plugin, docker-compose-plugin). Then `sudo systemctl enable --now docker`. The commands below use sudo; no docker group membership is required.

## 3. Clone the repository

```bash
sudo apt-get update && sudo apt-get install -y git
git clone https://github.com/Randy3m2/BruniMusic.git ~/brunimusic
cd ~/brunimusic
umask 077
cp -n .env.example .env
chmod 600 .env
nano .env
```

Set the Discord bot token, guild ID, a random Lavalink password and a newly issued YouTube refresh token, privately. Revoke the previously exposed refresh token first; use only an account and audio source you are authorized to use. If not yet authenticated, leave the YouTube refresh token blank and follow the local OAuth logs privately. Do not send any credentials to chat or commit them to GitHub.

## 4. Switch over
Stop the local Windows bot using Stop.bat before starting the cloud bot, so the two do not run with the same Discord token.

```bash
sudo bash deploy.sh
sudo docker compose logs --tail 50 bot
```

Wait for Audio server ready. Validate `/play` and all controls in Discord. Both containers use restart: unless-stopped. This does not prevent free-tier reclamation or upstream provider failure.

If you need to authenticate on the VM, use `sudo docker compose logs -f lavalink` privately, then `Ctrl+C` only exits the log viewer. Save a new refresh token privately in `.env` (single quotes), and run `sudo docker compose up -d --force-recreate lavalink`. Check bot readiness again. Never share logs containing authentication material.

## 5. Rollback / maintenance
If cloud playback fails, run `sudo docker compose down` before restarting your local copy. Cloud IPs may behave differently and ARM voice playback has not been validated in this project. For future UI updates, review changes, preserve .env, then `git pull --ff-only` and `sudo docker compose up -d --build --no-deps --force-recreate bot`. If the audio configuration changes, recreate Lavalink too.
