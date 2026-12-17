# boot/

Artifacts for this namespace, one level below the data.

`boot/` is where an opaque bundle lives: a horcrux (`keystone-p_<password>.svg`), a zip, a tarball, any format a tool ships as a single file. Flat files at the namespace root are the readable data; `boot/` is the artifact.

An artifact is a payload a record can name. Its record goes under a tier and points here:

    { "kind": "brain", "subject": "keystone",
      "payload": { "sha256": "<hash>", "mediaType": "image/svg+xml",
                   "location": "keystone/boot/keystone-p_truearch.svg" } }

Generate the horcrux with vant, then record it:

    vant horcrux create .this/keystone/boot/keystone-p_truearch.svg truearch
