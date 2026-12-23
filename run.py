#!/usr/bin/env python3
"""Run a SolidCraft TypeScript script (such as fanfold.ts) in the running SolidCraft app.

    ./run.py fanfold.ts                  # builds in a new tab named after the file
    ./run.py fanfold.ts --tab my_test    # new tab with another name
    ./run.py fanfold.ts --active         # into the active tab (adds to what is there)

SolidCraft must be open with its control port on (default 127.0.0.1:27878; start it with
`solidcraft --control 27878` if needed). This talks to it through `solidcraft-cli mcp --connect`,
the same MCP bridge an AI agent uses, and calls its run_script tool. No packages needed.
"""
import argparse
import json
import os
import subprocess
import sys


class Mcp:
    def __init__(self, addr):
        self.p = subprocess.Popen(
            ["solidcraft-cli", "mcp", "--connect", addr],
            stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)
        self.n = 0

    def _send(self, msg):
        self.p.stdin.write(json.dumps(msg) + "\n")
        self.p.stdin.flush()

    def request(self, method, params):
        self.n += 1
        self._send({"jsonrpc": "2.0", "id": self.n, "method": method, "params": params})
        while True:
            line = self.p.stdout.readline()
            if not line:
                sys.exit("solidcraft-cli mcp ended unexpectedly")
            msg = json.loads(line)
            if msg.get("id") == self.n:
                if "error" in msg:
                    sys.exit(f"MCP error: {msg['error'].get('message', msg['error'])}")
                return msg["result"]

    def notify(self, method):
        self._send({"jsonrpc": "2.0", "method": method})

    def tool(self, name, args):
        res = self.request("tools/call", {"name": name, "arguments": args})
        text = "\n".join(c.get("text", "") for c in res.get("content", []) if c.get("type") == "text")
        return res.get("isError", False), text

    def close(self):
        self.p.stdin.close()
        self.p.wait(timeout=10)


def main():
    ap = argparse.ArgumentParser(description="Run a SolidCraft .ts script in the running app.")
    ap.add_argument("script")
    ap.add_argument("--tab", help="name of the new tab (default: the script's file name)")
    ap.add_argument("--active", action="store_true", help="run in the active tab instead of a new one")
    ap.add_argument("--connect", default="127.0.0.1:27878", help="SolidCraft control address")
    ap.add_argument("--full", action="store_true", help="print the whole reply, every step included")
    a = ap.parse_args()

    source = open(a.script, encoding="utf-8").read()
    m = Mcp(a.connect)
    m.request("initialize", {"protocolVersion": "2025-03-26", "capabilities": {},
                             "clientInfo": {"name": "fanfold-run", "version": "1"}})
    m.notify("notifications/initialized")

    if not a.active:
        tab = a.tab or os.path.splitext(os.path.basename(a.script))[0]
        err, text = m.tool("call_command", {"id": "file.new", "params": {"name": tab, "new_tab": True}})
        if err:
            sys.exit(f"could not open a new tab: {text}")
        print(f"new tab: {tab}")

    # One run_script call may take at most 120 s. A script can be cut into stages with lines that
    # start with "// @@stage": everything before the first marker (parameters, derived values,
    # helpers) is the header, prepended to every stage; the stages run one after another in the tab.
    lines = source.split("\n")
    marks = [i for i, l in enumerate(lines) if l.startswith("// @@stage")]
    if marks:
        header = lines[:marks[0]]
        bounds = marks + [len(lines)]
        stages = [(bounds[k], lines[bounds[k]:bounds[k + 1]]) for k in range(len(marks))]
    else:
        header, stages = [], [(0, lines)]

    for n, (start, body) in enumerate(stages, 1):
        label = f" (stage {n}/{len(stages)})" if len(stages) > 1 else ""
        print(f"running {a.script}{label} ...", flush=True)
        err, text = m.tool("run_script", {"source": "\n".join(header + body), "deltas": False})
        try:
            reply = json.loads(text)
        except ValueError:
            reply = None
        failed = err or reply is None or not reply.get("ok", False)
        if a.full or reply is None:
            print(text)
        if failed:
            if reply is not None:
                e = reply.get("error", {})
                line = e.get("line")
                if isinstance(line, int) and line > len(header):   # map back to the file's line number
                    line = start + (line - len(header))
                print(f"FAILED at line {line}: {e.get('message', text)}")
                if e.get("source_line"):
                    print(f"  {e['source_line']}")
                print("(the failed stage was rolled back; earlier stages stay in the tab)" if n > 1 else "")
            m.close()
            sys.exit(1)
        print(f"  ok: {reply.get('commands')} commands")
        if reply.get("output"):
            print(reply["output"])
    m.close()
    print(json.dumps(reply.get("value"), indent=1))


if __name__ == "__main__":
    main()
