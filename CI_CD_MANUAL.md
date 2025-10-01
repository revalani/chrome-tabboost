# Chrome Extension CI/CD Manual

This document provides a comprehensive guide to setting up a Continuous Integration and Continuous Deployment (CI/CD) pipeline for your Chrome extension using GitHub Actions.

## Table of Contents

1.  [Prerequisites](#prerequisites)
2.  [Step 1: Setting Up Google Cloud for API Access](#step-1-setting-up-google-cloud-for-api-access)
    *   [1.1: Create a Google Cloud Project](#11-create-a-google-cloud-project)
    *   [1.2: Enable the Chrome Web Store API](#12-enable-the-chrome-web-store-api)
    *   [1.3: Configure the OAuth Consent Screen](#13-configure-the-oauth-consent-screen)
    *   [1.4: Create OAuth 2.0 Credentials](#14-create-oauth-20-credentials)
3.  [Step 2: Obtaining Your Refresh Token](#step-2-obtaining-your-refresh-token)
4.  [Step 3: Configuring Your GitHub Repository](#step-3-configuring-your-github-repository)
    *   [3.1: Add Repository Secrets](#31-add-repository-secrets)
5.  [Step 4: Understanding the CI/CD Workflow](#step-4-understanding-the-cicd-workflow)
    *   [4.1: Workflow File](#41-workflow-file)
    *   [4.2: Workflow Triggers](#42-workflow-triggers)
    *   [4.3: Workflow Steps](#43-workflow-steps)
6.  [Step 5: Manual Publishing Process](#step-5-manual-publishing-process)

---

## Prerequisites

Before you begin, ensure you have the following:

*   A Google account to access the Google Cloud Console.
*   A Chrome Web Store developer account.
*   The Chrome extension project hosted on a GitHub repository.
*   The ID of your extension. You can find this in the Chrome Web Store developer dashboard URL after the first time you upload your extension manually.

## Step 1: Setting Up Google Cloud for API Access

To interact with the Chrome Web Store API, you need to set up a Google Cloud project and create the necessary API credentials.

### 1.1: Create a Google Cloud Project

1.  Go to the [Google Cloud Console](https://console.cloud.google.com/).
2.  Click on the project dropdown in the top navigation bar and click **"New Project"**.
3.  Give your project a name (e.g., "My Chrome Extension Publisher") and click **"Create"**.

### 1.2: Enable the Chrome Web Store API

1.  In your new project, navigate to the **"APIs & Services"** > **"Library"**.
2.  Search for **"Chrome Web Store API"** and select it.
3.  Click the **"Enable"** button.

### 1.3: Configure the OAuth Consent Screen

1.  Navigate to **"APIs & Services"** > **"OAuth consent screen"**.
2.  Select **"External"** for the user type and click **"Create"**.
3.  Fill in the required information:
    *   **App name:** A descriptive name for your application (e.g., "Extension Publisher").
    *   **User support email:** Your email address.
    *   **Developer contact information:** Your email address.
4.  Click **"Save and Continue"**.
5.  On the **"Scopes"** page, click **"Save and Continue"**.
6.  On the **"Test users"** page, add your Google account email address as a test user. This is crucial for generating the refresh token.
7.  Click **"Save and Continue"** and then **"Back to Dashboard"**.

### 1.4: Create OAuth 2.0 Credentials

1.  Go to **"APIs & Services"** > **"Credentials"**.
2.  Click **"Create Credentials"** and select **"OAuth client ID"**.
3.  For the **"Application type"**, select **"Desktop app"**.
4.  Give the client ID a name (e.g., "Desktop Client 1") and click **"Create"**.
5.  A dialog will appear showing your **Client ID** and **Client Secret**. Copy these values. You will need them later.

## Step 2: Obtaining Your Refresh Token

A refresh token is a long-lived credential that allows your CI/CD pipeline to obtain new access tokens without manual intervention.

1.  Construct the following URL in your browser, replacing `$CLIENT_ID` with the client ID you obtained in the previous step:

    ```
    https://accounts.google.com/o/oauth2/auth?response_type=code&scope=https://www.googleapis.com/auth/chromewebstore&client_id=$CLIENT_ID&redirect_uri=urn:ietf:wg:oauth:2.0:oob
    ```

2.  Open the URL in your browser. You will be prompted to sign in with your Google account (use the same one you added as a test user).
3.  Accept the permission request.
4.  You will be redirected to a page with an authorization code. Copy this code.
5.  Now, you need to exchange this authorization code for a refresh token. Open your terminal and run the following `curl` command, replacing `$CLIENT_ID`, `$CLIENT_SECRET`, and `$CODE` with your actual values:

    ```bash
    curl "https://accounts.google.com/o/oauth2/token" -d \
    "client_id=$CLIENT_ID&client_secret=$CLIENT_SECRET&code=$CODE&grant_type=authorization_code&redirect_uri=urn:ietf:wg:oauth:2.0:oob"
    ```

6.  The response will be a JSON object containing an `access_token` and a `refresh_token`. **Securely store the `refresh_token` value.** This is the token you will use in your CI/CD pipeline.

## Step 3: Configuring Your GitHub Repository

### 3.1: Add Repository Secrets

Never hardcode your credentials in your repository. Use GitHub's encrypted secrets to store them securely.

1.  In your GitHub repository, go to **"Settings"** > **"Secrets and variables"** > **"Actions"**.
2.  Click **"New repository secret"** for each of the following:
    *   `EXTENSION_ID`: The ID of your Chrome extension.
    *   `CLIENT_ID`: Your OAuth 2.0 Client ID.
    *   `CLIENT_SECRET`: Your OAuth 2.0 Client Secret.
    *   `REFRESH_TOKEN`: The refresh token you obtained.

## Step 4: Understanding the CI/CD Workflow

The CI/CD workflow is defined in a YAML file located in the `.github/workflows/` directory of your repository.

### 4.1: Workflow File

The workflow will be located at `.github/workflows/publish.yml`.

### 4.2: Workflow Triggers

The workflow is triggered manually using `workflow_dispatch`. This allows you to control when a new version is published. It also accepts an input to decide whether to publish to the public or only to trusted testers.

### 4.3: Workflow Steps

The workflow will perform the following steps:

1.  **Checkout Code:** Checks out your repository's code.
2.  **Setup Node.js:** Sets up the Node.js environment.
3.  **Install Dependencies:** Installs the project's dependencies using `npm install`.
4.  **Publish to Chrome Web Store:** Runs the `npm run publish:ci` script, which in turn executes `scripts/publish.js`. This script will:
    *   Build the extension.
    *   Create a zip file.
    *   Upload and publish the extension to the Chrome Web Store using the credentials stored in GitHub Secrets.

## Step 5: Manual Publishing Process

You can also publish the extension manually from your local machine.

1.  **Create a `.env` file** in the root of the project.
2.  Add your credentials to the `.env` file:
    ```
    EXTENSION_ID=your_extension_id
    CLIENT_ID=your_client_id
    CLIENT_SECRET=your_client_secret
    REFRESH_TOKEN=your_refresh_token
    ```
3.  Run the appropriate npm script:
    *   `npm run publish`: To publish to trusted testers with a prompt to go public.
    *   `npm run publish:test`: To publish only to trusted testers.