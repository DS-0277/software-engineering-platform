# Tools included in the DevOps course

Everything here runs inside the page, also when `index.html` is opened straight from disk. Nothing is loaded from the internet.

| File | What it is | Licence |
|---|---|---|
| `optools-1.js`, `optools-2.js`, `wasm_exec.js` | Real Go code compiled to WebAssembly: the template engine of Helm 4, Kustomize, the Kubernetes types, BuildKit's Dockerfile parser, actionlint, Prometheus' query engine, CEL, HCL (for the OpenTofu console). Source: `tools/devops-optools/` | The Go modules are under Apache-2.0, MIT, BSD and MPL-2.0: `licenses/optools-modules.txt`. Go itself: `licenses/go-LICENSE.txt` |
| `libv86.js`, `v86-1.js` | v86 0.5.499, an x86 computer in the browser | BSD-2-Clause, `licenses/v86-LICENSE.txt` |
| `linux-1.js` to `linux-3.js` | The memory of a small Linux computer that has already started (kernel, Ubuntu 18.04 command line tools, BIOS) | see below |
| `xterm.js`, `xterm.css` | The terminal window | MIT, `licenses/xterm-LICENSE.txt` |
| `js-yaml.js` | Reads and writes YAML | MIT, `licenses/js-yaml-LICENSE.txt` |
| `fzstd.js` | Unpacks the files above | MIT, `licenses/fzstd-LICENSE.txt` |

The simulated consoles (Docker, Kubernetes, GitHub Actions, Argo CD, Ansible and the others) are our own code in `devops/engine/`. The names belong to their owners; the course is not connected with them.

## Building the tools again

    cd tools/devops-optools && GOOS=js GOARCH=wasm go build -ldflags="-s -w" -o optools.wasm .
    zstd -19 optools.wasm
    node tools/devops-pack.js optools=tools/devops-optools/optools.wasm.zst

`wasm_exec.js` must come from the same Go version (1.27): `$(go env GOROOT)/lib/wasm/wasm_exec.js`.

## The small Linux and its source code

The machine contains free software under the GPL, LGPL and other licences. The programs were taken unchanged from the Ubuntu 18.04 archive; only debugging symbols, documentation and unneeded files were removed. curl 8.5.0 and the kernel were compiled from the unchanged sources.

- **Linux 6.8**, GPL-2.0 (`licenses/linux-COPYING.txt`, `licenses/linux-GPL-2.0.txt`). Source: <https://cdn.kernel.org/pub/linux/kernel/v6.x/linux-6.8.tar.xz>. Our complete settings: `tools/devops-linux/kernel.config` (the lines that matter are in `kernel.config-fragment`).
- **curl 8.5.0**, curl licence. Source: <https://curl.se/download/curl-8.5.0.tar.gz>.
- **SeaBIOS** (starts the machine), LGPL-3.0 (`licenses/seabios-LGPL-3.0.txt`). Source: <https://www.seabios.org/Download>, <https://launchpad.net/ubuntu/+source/seabios>.
- **The packages in the table.** Copyright notices: `licenses/linux-packages.txt`. The complete source code of each one, in exactly this version, is at `https://launchpad.net/ubuntu/+source/NAME/VERSION`.
- **The scripts** that put it together: `tools/devops-linux/` (`getdeb.py` fetches the packages, `mkroot.sh` builds the file system, `boot.mjs` starts it once and saves its memory).

If one of these addresses no longer works, open an issue in this repository, and we will provide the source code.

| Source package | Version | Contained as |
|---|---|---|
| acl | 2.2.52-3build1 | libacl1 |
| attr | 1:2.4.47-2build1 | libattr1 |
| audit | 1:2.8.2-1ubuntu1.1 | libaudit-common, libaudit1 |
| base-files | 10.1ubuntu2.12 | base-files |
| bash | 4.4.18-2ubuntu1.3 | bash |
| bsdmainutils | 11.1.2ubuntu1 | bsdmainutils |
| busybox | 1:1.27.2-2ubuntu3.4 | busybox-static |
| bzip2 | 1.0.6-8.1ubuntu0.2 | libbz2-1.0 |
| coreutils | 8.28-1ubuntu1 | coreutils |
| curl | 7.58.0-2ubuntu3.24 | curl, libcurl4 |
| cyrus-sasl2 | 2.1.27~101-g0780600+dfsg-3ubuntu2.4 | libsasl2-2, libsasl2-modules-db |
| db5.3 | 5.3.28-13.1ubuntu1.1 | libdb5.3 |
| debianutils | 4.8.4 | debianutils |
| diffutils | 1:3.6-1 | diffutils |
| e2fsprogs | 1.44.1-1ubuntu1.4 | libcom-err2 |
| elfutils | 0.170-0.4ubuntu0.1 | libelf1 |
| file | 1:5.32-2ubuntu0.4 | file, libmagic-mgc, libmagic1 |
| findutils | 4.6.0+git+20170828-2 | findutils |
| gcc-8 | 8.4.0-1ubuntu1~18.04 | gcc-8-base, libgcc1 |
| glibc | 2.27-3ubuntu1.6 | libc-bin, libc6 |
| gmp | 2:6.1.2+dfsg-2ubuntu0.1 | libgmp10 |
| gnutls28 | 3.5.18-1ubuntu1.6 | libgnutls30 |
| grep | 3.1-2build1 | grep |
| gzip | 1.6-5ubuntu1.2 | gzip |
| heimdal | 7.5.0+dfsg-1ubuntu0.4 | libasn1-8-heimdal, libgssapi3-heimdal, libhcrypto4-heimdal, libheimbase1-heimdal, libheimntlm0-heimdal, libhx509-5-heimdal, libkrb5-26-heimdal, libroken18-heimdal, libwind0-heimdal |
| hostname | 3.20 | hostname |
| iproute2 | 4.15.0-2ubuntu1.3 | iproute2 |
| jq | 1.5+dfsg-2 | jq, libjq1 |
| keyutils | 1.5.9-9.2ubuntu2.1 | libkeyutils1 |
| krb5 | 1.16-2ubuntu0.4 | libgssapi-krb5-2, libk5crypto3, libkrb5-3, libkrb5support0 |
| less | 487-0.1 | less |
| libbsd | 0.8.7-1ubuntu0.1 | libbsd0 |
| libcap-ng | 0.7.7-3.1 | libcap-ng0 |
| libffi | 3.2.1-8 | libffi6 |
| libgcrypt20 | 1.8.1-4ubuntu1.3 | libgcrypt20 |
| libgpg-error | 1.27-6 | libgpg-error0 |
| libidn2 | 2.0.4-1.1ubuntu0.2 | libidn2-0 |
| libmnl | 1.0.4-2 | libmnl0 |
| libonig | 6.7.0-1 | libonig4 |
| libpsl | 0.19.1-5build1 | libpsl5 |
| libselinux | 2.7-2build2 | libselinux1 |
| libsemanage | 2.7-2build2 | libsemanage-common, libsemanage1 |
| libsepol | 2.7-1ubuntu0.1 | libsepol1 |
| libtasn1-6 | 4.13-2 | libtasn1-6 |
| libunistring | 0.9.9-0ubuntu2 | libunistring2 |
| lz4 | 0.0~r131-2ubuntu3.1 | liblz4-1 |
| mawk | 1.3.3-17ubuntu3 | mawk |
| nano | 2.9.3-2 | nano |
| ncurses | 6.1-1ubuntu1.18.04.1 | libncurses5, libncursesw5, libtinfo5, ncurses-base |
| netcat-openbsd | 1.187-1ubuntu0.1 | netcat-openbsd |
| nettle | 3.4.1-0ubuntu0.18.04.1 | libhogweed4, libnettle6 |
| nghttp2 | 1.30.0-1ubuntu1 | libnghttp2-14 |
| openldap | 2.4.45+dfsg-1ubuntu1.11 | libldap-2.4-2, libldap-common |
| openssl | 1.1.1-1ubuntu2.1~18.04.23 | libssl1.1 |
| p11-kit | 0.23.9-2ubuntu0.1 | libp11-kit0 |
| pam | 1.1.8-3.6ubuntu2.18.04.6 | libpam-modules-bin, libpam-modules, libpam-runtime, libpam0g |
| pcre3 | 2:8.39-9ubuntu0.1 | libpcre3 |
| procps | 2:3.3.12-3ubuntu1.2 | libprocps6, procps |
| psmisc | 23.1-1ubuntu0.1 | psmisc |
| rtmpdump | 2.4+20151223.gitfa8646d.1-1 | librtmp1 |
| sed | 4.4-2 | sed |
| shadow | 1:4.5-1ubuntu2.5 | login, passwd |
| sqlite3 | 3.22.0-1ubuntu0.7 | libsqlite3-0 |
| strace | 4.21-1ubuntu1 | strace |
| stress | 1.0.4-2 | stress |
| sudo | 1.8.21p2-3ubuntu1.6 | sudo |
| systemd | 237-3ubuntu10.57 | libsystemd0, libudev1 |
| tar | 1.29b-2ubuntu0.4 | tar |
| tree | 1.7.0-5 | tree |
| util-linux | 2.31.1-0.4ubuntu3.7 | bsdutils, fdisk, libblkid1, libfdisk1, libmount1, libsmartcols1, libuuid1, mount, util-linux |
| xz-utils | 5.2.2-1.3ubuntu0.1 | liblzma5 |
| zlib | 1:1.2.11.dfsg-0ubuntu2.2 | zlib1g |
