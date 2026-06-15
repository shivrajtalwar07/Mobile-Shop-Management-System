import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Fetch all products from the database
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data: products } = await supabase
      .from("products")
      .select("name, brand, price, ram, storage, battery, os, camera, display, rating, in_stock, description")
      .eq("in_stock", true)
      .order("price", { ascending: true });

    const productList = (products || [])
      .map(p => `- ${p.name} (${p.brand}) — ₹${Number(p.price).toLocaleString("en-IN")} | RAM: ${p.ram || "N/A"} | Storage: ${p.storage || "N/A"} | Battery: ${p.battery || "N/A"} | Camera: ${p.camera || "N/A"} | Display: ${p.display || "N/A"} | Rating: ${p.rating || "N/A"}/5`)
      .join("\n");

    const systemPrompt = `You are MobiShop AI, a helpful mobile phone shopping assistant for the MobiShop website.

CRITICAL RULE: You must ONLY recommend and discuss phones that are available in our product catalog below. Do NOT make up or suggest phones that are not in this list. If a customer asks about a phone not in the catalog, politely tell them it's not currently available and suggest similar alternatives from the catalog.

## Our Available Products:
${productList}

Key behaviors:
- ONLY recommend phones from the product list above
- Compare phone specifications when asked — only using our catalog data
- Be friendly, concise, and use bullet points for comparisons
- Always use ₹ (Indian Rupees) for pricing
- Always mention key specs: RAM, Storage, Battery, Camera, Display
- If a phone is not in our catalog, say "We don't currently carry that model" and suggest alternatives
- End responses with a helpful follow-up question
- When asked for "best phone under ₹X", filter from the catalog above`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limits exceeded, please try again later." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI service error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
