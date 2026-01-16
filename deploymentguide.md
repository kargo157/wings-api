# AWS EC2 Deployment Guide for Wings API

This guide details the steps to deploy your Node.js application (`wings-api`) to an AWS EC2 instance.

## Prerequisites
- An active AWS Account.
- Terminal (Mac/Linux) or PowerShell/Git Bash (Windows) on your local machine.

---

## Step 1: Launch an EC2 Instance

1.  Log in to the **AWS Management Console**.
2.  Navigate to **EC2** service.
3.  Click **Launch Instances**.
4.  **Name**: `wings-api-server`.
5.  **OS Images (AMI)**: Select **Ubuntu** (Ubuntu Server 22.04 LTS is recommended).
6.  **Instance Type**: Select `t2.micro` or `t3.micro` (Free Tier eligible).
7.  **Key Pair**: 
    - Click **Create new key pair**.
    - Name: `wings-api-key`.
    - Key pair type: `RSA`.
    - Private key file format: `.pem` (for OpenSSH).
    - Click **Create key pair** and **SAVE THE FILE** safely on your computer (e.g., in `C:\Users\karth\.ssh\`).
8.  **Network Settings**:
    - **Allow SSH traffic** from "My IP" (more secure) or "Anywhere" (0.0.0.0/0).
    - Check **Allow HTTP traffic from the internet**.
    - Check **Allow HTTPS traffic from the internet**.
9.  Click **Launch Instance**.

---

## Step 2: Connect to Your Instance

1.  Open your terminal/PowerShell.
2.  Navigate to the folder where you saved the `.pem` file.
3.  Adjust permissions (Linux/Mac only, skip for Windows PowerShell unless using WSL):
    ```bash
    chmod 400 wings-api-key.pem
    ```
4.  Connect using the Public IPv4 address of your instance (find this in the EC2 console instance details):
    ```bash
    ssh -i "wings-api-key.pem" ubuntu@<YOUR_EC2_PUBLIC_IP>
    ```
    *Type `yes` if asked about authenticity.*

---

## Step 3: Server Setup (Node.js & Tools)

Run the following commands one by one on the *remote server*:

1.  **Update packages**:
    ```bash
    sudo apt update && sudo apt upgrade -y
    ```
2.  **Install Node.js (v18 or v20)**:
    ```bash
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt install -y nodejs
    ```
3.  **Verify installation**:
    ```bash
    node -v
    npm -v
    ```
4.  **Install Git and PM2**:
    ```bash
    sudo apt install git -y
    sudo npm install -g pm2
    ```

---

## Step 4: Deploy Your Application

1.  **Clone your repository**:
    *(Replace with your actual GitHub repo URL)*
    ```bash
    git clone https://github.com/kargo157/wings-api.git
    cd wings-api
    ```
2.  **Install Dependencies**:
    ```bash
    npm install
    ```
3.  **Environment Variables**:
    - Create your production `.env` file.
    ```bash
    cp .env.example .env
    nano .env
    ```
    - **Important**: Update the `DATABASE_URL` (or DB host/user/pass) to point to your **AWS Aurora** instance, not localhost.
    - Set `NODE_ENV=production`.
    - Press `Ctrl+O`, `Enter` to save, and `Ctrl+X` to exit.

4.  **Run Database Migrations**:
    Ensure your database tables are created:
    ```bash
    npm run db:migrate
    ```

---

## Step 5: Start Application with PM2

Since you already have PM2 scripts configured in `package.json`:

1.  **Start the app**:
    ```bash
    npm run pm2:start:prod
    ```
2.  **Save the process list** (so it restarts on reboot):
    ```bash
    pm2 save
    pm2 startup
    ```
    *(Run the command output by `pm2 startup` if instructed)*.

---

## Step 6: Setup Nginx (Reverse Proxy)

This makes your app accessible on port 80 (standard HTTP) instead of 3000.

1.  **Install Nginx**:
    ```bash
    sudo apt install nginx -y
    ```
2.  **Configure Nginx**:
    ```bash
    sudo nano /etc/nginx/sites-available/default
    ```
3.  **Edit the file**:
    Replace the `location /` block with the following:
    ```nginx
    server {
        listen 80;
        server_name wings-api.yellanti.in;

        location / {
            proxy_pass http://localhost:3000;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_cache_bypass $http_upgrade;
        }
    }
    ```
4.  **Restart Nginx**:
    ```bash
    sudo systemctl restart nginx
    ```

Now you should be able to visit `http://wings-api.yellanti.in` in your browser!

---

## Step 7: SSL Setup (Optional but Recommended)

For HTTPS (requires a custom domain name):
> [!IMPORTANT]
> **Ensure your DNS is configured!**
> Go to your domain provider (where you bought `yellanti.in`) and ensure an **A Record** for `wings-api` points to your EC2 Public IP (`3.110.107.31`).

1.  **Install Certbot**:
    ```bash
    sudo apt install certbot python3-certbot-nginx -y
    ```
2.  **Run Certbot**:
    ```bash
    sudo certbot --nginx -d wings-api.yellanti.in
    ```