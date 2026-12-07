# Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
# SPDX-License-Identifier: Apache-2.0

FROM public.ecr.aws/nginx/nginx:alpine@sha256:195b362d559c7c636380009537deec6a7e8abaab08edc90ed22290791d32cf92

# Upgrade every installed package to the latest Alpine release, because the base image
# lags the repo (for example, the base ships openssl 3.5.9-r1).
# This does not update nginx itself, which comes from nginx.org; bump the digest for that.
# Then install AWS CLI for S3 operations (this pulls in python3).
# The version floors stop the build if the repo does not have these fixes:
# libxml2 >= 2.13.9-r5 for CVE-2026-11979, CVE-2026-1757, CVE-2026-0990, CVE-2026-86137,
# CVE-2026-86138, CVE-2026-86139, CVE-2026-86140, CVE-2026-86142, and CVE-2026-86143;
# libexpat >= 2.11.0-r0 for CVE-2026-124317 and CVE-2026-128241;
# libssl3 and libcrypto3 >= 3.5.10-r0 for CVE-2026-107493, CVE-2026-124709,
# CVE-2026-84785, CVE-2026-84786, CVE-2026-107494, CVE-2026-120666, and CVE-2026-121482;
# busybox, busybox-binsh, and ssl_client >= 1.37.0-r32 for CVE-2026-140044.
RUN apk upgrade --no-cache && \
    apk add --no-cache aws-cli 'libxml2>=2.13.9-r5' 'libexpat>=2.11.0-r0' \
        'libssl3>=3.5.10-r0' 'libcrypto3>=3.5.10-r0' \
        'busybox>=1.37.0-r32' 'busybox-binsh>=1.37.0-r32' 'ssl_client>=1.37.0-r32'

# Copy nginx configuration and entrypoint script
COPY nginx.conf /etc/nginx/nginx.conf
COPY security-headers.conf /etc/nginx/security-headers.conf

COPY entrypoint.sh /usr/local/bin/entrypoint.sh

# Set permissions for the built-in nginx user and switch to it
RUN chmod +x /usr/local/bin/entrypoint.sh && \
    chown -R nginx:nginx /usr/share/nginx/html /var/cache/nginx && \
    chown nginx:nginx /etc/nginx/security-headers.conf && \
    rm -f /var/run/nginx.pid

USER nginx
EXPOSE 8080
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
