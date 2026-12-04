# Qualysium address proof

Qualysium launches Montra coins on Elysium. Each address incorporates a public set of measurements from IBM’s `ibm_marrakesh` quantum computer.

[See the proof on Qualysium](https://qualysium.xyz/proof/)

## Verify the sample offline

Install Python 3.9 or later and [Foundry’s `cast`](https://getfoundry.sh/cast/overview/). Run this from the repository root.

```sh
python3 verify-address.py fork-address.json ibm-measurements.json
```

The expected result is `MATCH 0x693d9398259e7d6235b80f74e50352e2c601b909` for a disposable unsigned Elysium fork example.

For a live coin, open its quantum proof panel on Qualysium and download the proof JSON. Run the same command with that file in place of `fork-address.json`. The offline verifier recomputes the address from the proof inputs. To confirm deployment, check the accompanying transaction receipt on [the Elysium explorer](https://elysium.kinetiq.xyz/explorer), including the Montra factory, token address, creator and pool.

## Where the address comes from

1. Read the 16 shots in their original order and pack the 256 measurement bits. The verifier checks the archive against the pinned SHA-256 digest.
2. Hash the chain ID, factory, creator, metadata URI and both measurement digests in the fixed ABI-encoded format in [the site’s derivation source](quantum.mjs). The result is the launch salt.
3. Combine the creator and salt using Montra’s factory rule and compute the token address with CREATE2 and the ERC-1167 clone init code.

Each Qualysium launch reuses the same public measurement archive. Each launch also commits to its own metadata URI and creator. The proof establishes the connection between the archived bits and the token address. Wallet and transaction security follow Elysium’s signing rules.

## Measurement provenance

QUBIT published the [original IBM job record](https://github.com/humdonsolana/QUBIT/blob/494d82adb6c97b25dae6287e2052d99dcbe927c2/proof/quantum_results.json) for job `db3vkeclf4us73c206fg` on `ibm_marrakesh`. The archive here preserves those published bytes. Its SHA-256 is `70f278b95b555fc6b6ea2637169228b81c47fa861afa5c4f3f0938658f802668`. See [QUBIT’s MIT notice](LICENSE-QUBIT).
