# @kirimemail/n8n-nodes-marketing-v3

n8n community node for KIRIM.EMAIL marketing automation platform. Manage subscribers and lists in your n8n workflows.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

[Installation](#installation)  
[Operations](#operations)  
[Credentials](#credentials)  
[Compatibility](#compatibility)  
[Usage](#usage)  
[Resources](#resources)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation.

## Operations

- **Subscriber**
  - Add to List - Add a subscriber to a list
  - Delete from List - Remove a subscriber from a list

## Credentials

KIRIM.EMAIL uses HMAC-based authentication.

1. Log in to your KIRIM.EMAIL account
2. Get your API key from the application settings
3. Use your username (Auth-ID) and API token to create credentials in n8n

The node automatically generates the HMAC authorization token for each API request.

## Compatibility

Compatible with n8n@1.60.0 or later

## Usage

### Add Subscriber to List

1. Create KIRIM.EMAIL API credentials with your username and API token
2. Select a list from your KIRIM.EMAIL account
3. Enter the subscriber's email address
4. Optionally add full name, tags, and custom fields

### Delete Subscriber from List

1. Create KIRIM.EMAIL API credentials
2. Select a list
3. Choose deletion method: by email or by subscriber ID
4. Enter the email or subscriber ID

## Resources

- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [KIRIM.EMAIL API documentation](https://docs.kirim.email)
