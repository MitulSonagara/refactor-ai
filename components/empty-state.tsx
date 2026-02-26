"use client";

import { Code2, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const EXAMPLES = [
  {
    label: "React Hook",
    code: `import { useState, useEffect } from 'react';

function useUserData(userId) {
  var data = null;
  var loading = false;
  var error = null;
  
  useEffect(() => {
    loading = true;
    fetch('/api/users/' + userId)
      .then(res => res.json())
      .then(json => {
        data = json;
        loading = false;
      })
      .catch(err => {
        error = err;
        loading = false;
      });
  }, [userId]);

  return { data, loading, error };
}`,
  },
  {
    label: "Utility Function",
    code: `function processOrders(orders) {
  var result = [];
  for(var i = 0; i < orders.length; i++) {
    var order = orders[i];
    if(order.status == 'pending') {
      if(order.total > 0) {
        var tax = order.total * 0.1;
        var total = order.total + tax;
        result.push({id: order.id, total: total, status: 'processed'});
      }
    }
  }
  return result;
}`,
  },
  {
    label: "API Handler",
    code: `app.post('/api/login', async (req, res) => {
  const user = await db.query('SELECT * FROM users WHERE email = ' + req.body.email);
  if(user) {
    if(user.password == req.body.password) {
      req.session.user = user;
      res.json({success: true, user: user});
    } else {
      res.json({success: false});
    }
  } else {
    res.json({success: false});
  }
});`,
  },
];

interface EmptyStateOverlayProps {
  onLoadExample: (code: string) => void;
  onDismiss: () => void;
}

export function EmptyStateOverlay({ onLoadExample, onDismiss }: Readonly<EmptyStateOverlayProps>) {
  return (
    /*
     * Sits on top of the Monaco editor. The wrapper is pointer-events-none
     * so the editor underneath still receives clicks/focus directly.
     * Only interactive buttons re-enable pointer events.
     */
    <div
      className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-6 p-8 text-center select-none pointer-events-none"
      aria-hidden="true"
    >
      {/* Soft blur so the empty editor line-numbers don't distract */}
      <div className="absolute inset-0 bg-background/80 backdrop-blur-[2px]" />

      <div className="relative flex flex-col items-center gap-6">
        {/* Icon */}
        <div className="relative">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Code2 className="w-7 h-7 text-primary/70" />
          </div>
          <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center shadow-sm">
            <Wand2 className="w-2.5 h-2.5 text-primary-foreground" />
          </div>
        </div>

        {/* Heading */}
        <div className="flex flex-col gap-1.5 max-w-xs">
          <h3 className="text-base font-semibold tracking-tight">
            Paste your code to get started
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Type or paste code anywhere, select a mode, then hit{" "}
            <span className="font-medium text-foreground">Refactor Code</span>.
          </p>
        </div>

        {/* Dismiss — focuses the hidden editor */}
        <button
          className="pointer-events-auto px-4 py-2 rounded-lg border border-dashed border-border/60 text-xs text-muted-foreground hover:border-primary/40 hover:text-foreground hover:bg-muted/40 transition-colors cursor-text"
          onClick={onDismiss}
          type="button"
        >
          Click to start typing…
        </button>

        {/* Example buttons */}
        <div className="flex flex-col items-center gap-2 pointer-events-auto">
          <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">
            Or load an example
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            {EXAMPLES.map((ex) => (
              <Button
                key={ex.label}
                variant="outline"
                size="sm"
                className="h-7 text-xs px-3"
                onClick={() => onLoadExample(ex.code)}
                type="button"
              >
                {ex.label}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}