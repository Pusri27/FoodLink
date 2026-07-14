import React, { useState, useEffect, useRef } from "react";
import { supabase } from "../supabaseClient";
import blogFeaturedIllustration from "../blog_featured_illustration.png";

const DEFAULT_ARTICLES = [
  // ── SUSTAINABILITY ARTICLES ──
  {
    category: "Sustainability",
    tagIcon: "eco",
    tagClass: "text-emerald-700 bg-emerald-50 border border-emerald-100",
    title: "Composting 101 for Urban Dwellers",
    description: "No yard? No problem. How to start odorless, efficient indoor composting systems in small apartments.",
    content: "Composting is the natural process of recycling organic matter, such as leaves and food scraps, into a valuable fertilizer that can enrich soil and plants. For urban dwellers living in high-rise apartments, composting can feel out of reach due to lack of space and fear of unpleasant odors. Fortunately, modern composting techniques like Bokashi bins, vermicomposting (using worms), and compact electric composters have made indoor composting extremely accessible and entirely odorless.\n\nTo get started, choose a method that fits your daily food waste volume. Bokashi uses fermentation to break down all organic waste (including dairy and meat) under anaerobic conditions. Vermicomposting uses red wiggler worms to consume fruit peels and coffee grounds, converting them into nutrient-rich castings. By separating carbon-rich materials (like paper or cardboard) and nitrogen-rich food scraps, you can maintain a balanced bin that smells like fresh rain rather than rot. Reduce landfill waste today by starting your own indoor bin!",
    readTime: "4 min read",
    image: "https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&q=80&w=800",
    colSpan: "lg:col-span-4",
    isSpecial: false,
    textOnly: false, // Changed to false to ensure a beautiful cover image displays!
    views: 0,
    created_at: "2026-06-01T08:00:00Z",
  },
  {
    category: "Sustainability",
    tagIcon: "co2",
    tagClass: "text-emerald-700 bg-emerald-50 border border-emerald-100",
    title: "The Carbon Footprint of Food Waste",
    description: "How throwing away food contributes directly to global carbon emissions, and simple carbon-reducing home habits.",
    content: "Every year, roughly one-third of all food produced for human consumption is lost or wasted. When we discard edible food, we aren't just throwing away organic matter; we are wasting the massive amounts of water, energy, land, and fuel used to grow, package, and transport that food.\n\nOnce food ends up in landfills, it decomposes under anaerobic (oxygen-free) conditions, releasing methane—a greenhouse gas that is up to 25 times more potent than carbon dioxide at trapping heat in the atmosphere. In fact, if food waste were a country, it would be the third-largest emitter of greenhouse gases in the world, right after China and the United States. By planning meals, storing food correctly, and donating surplus items through apps like FoodLink, you can significantly reduce your carbon footprint and help preserve global resources.",
    readTime: "6 min read",
    image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=800",
    colSpan: "lg:col-span-4",
    isSpecial: false,
    textOnly: false,
    views: 0,
    created_at: "2026-06-05T09:00:00Z",
  },
  {
    category: "Sustainability",
    tagIcon: "shopping_cart",
    tagClass: "text-emerald-700 bg-emerald-50 border border-emerald-100",
    title: "Zero-Waste Grocery Shopping Hacks",
    description: "Actionable instructions on smart bulk buying, choosing packaging-free produce, and minimizing checkout waste.",
    content: "Heading to the grocery store is one of the most common ways single-use plastics enter our homes. From plastic produce bags to pre-packaged grains, the waste adds up quickly. Zero-waste grocery shopping is about shifting habits and preparing before you leave the house.\n\nFirst, invest in a set of reusable cotton produce bags and lightweight glass jars. When shopping, seek out bulk bins where you can weigh your container before filling it with oats, pasta, nuts, or spices. Avoid plastic-wrapped vegetables and opt for loose, single items instead. Not only does this cut down on packaging, but it also allows you to buy only what you need, reducing subsequent food waste. Finally, bring sturdy canvas tote bags to carry everything home. Shopping consciously is a simple yet powerful way to live sustainably.",
    readTime: "5 min read",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800",
    colSpan: "lg:col-span-4",
    isSpecial: false,
    textOnly: false,
    views: 0,
    created_at: "2026-06-10T10:00:00Z",
  },
  {
    category: "Sustainability",
    tagIcon: "eco",
    tagClass: "text-emerald-700 bg-emerald-50 border border-emerald-100",
    title: "The Rise of Circular Food Economies",
    description: "How cities worldwide are transforming waste streams into organic fertilizer, energy, and recycled packaging.",
    content: "Our current global food system is linear: we take resources from nature, make food, and discard the surplus as waste. A circular food economy, however, aims to mimic natural systems where waste does not exist. In a circular model, nutrients are cycled back into the soil, surplus food is redistributed to feed hungry communities, and unavoidable by-products are transformed into new materials or bioenergy.\n\nCities like Amsterdam and Tokyo are leading the charge by implementing local food loops. Restaurants donate food scraps to urban farms, which use the organic compost to grow fresh herbs and vegetables sold back to those same restaurants. Unavoidable waste is collected to generate clean biogas, powering delivery vehicles. Embracing circularity is essential for building resilient urban centers and mitigating agricultural environmental impact.",
    readTime: "7 min read",
    image: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=800",
    colSpan: "lg:col-span-4",
    isSpecial: false,
    textOnly: false,
    views: 0,
    created_at: "2026-06-12T11:00:00Z",
  },

  // ── STORAGE TIPS ARTICLES ──
  {
    category: "Storage",
    tagIcon: "kitchen",
    tagClass: "text-secondary bg-surface-container-high/90 border border-outline-variant",
    title: "The Perfect Fridge Topology",
    description: "Stop letting your crisper drawer become a graveyard. Learn the science of temperature zones in your refrigerator to maximize food lifespan.",
    content: "Proper refrigeration is key to extending the life of your food, but did you know that your fridge has distinct temperature zones? Storing items in the wrong place can cause premature spoilage or mold.\n\nHere is how to organize your fridge for optimal preservation:\n- **Top Shelves**: The temperature here is relatively consistent but slightly warmer. Best for ready-to-eat foods, leftovers, drinks, and fresh herbs.\n- **Bottom Shelves**: This is the coldest part of the main cabinet. Store raw meat, fish, and dairy products here to prevent temperature fluctuations.\n- **Crisper Drawers**: Designed to hold humidity. Store vegetables in the high-humidity drawer, and fruits in the low-humidity drawer to keep them crisp.\n- **Fridge Door**: The warmest zone due to frequent opening. Keep condiments, juices, and jarred goods here—never store milk or eggs in the door!",
    readTime: "3 min read",
    image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&q=80&w=800",
    colSpan: "lg:col-span-4",
    isSpecial: false,
    textOnly: false,
    views: 0,
    created_at: "2026-06-15T12:00:00Z",
  },
  {
    category: "Storage",
    tagIcon: "liquor",
    tagClass: "text-secondary bg-surface-container-high/90 border border-outline-variant",
    title: "Art of Fermentation: Preserve Everything",
    description: "Turn excess cabbage, onions, and cucumbers into delicious probiotic pickles that can last in your pantry for months.",
    content: "Before refrigerators existed, fermentation was a vital survival skill. Today, it is celebrated as an art form that transforms ordinary vegetables into complex, sour, and nutrient-rich delicacies. Fermentation uses lactic acid bacteria to preserve food naturally, preventing the growth of harmful pathogens.\n\nTo start fermenting at home, all you need is fresh vegetables, non-iodized salt, and clean glass jars. Chop cabbage finely to make sauerkraut, or slice cucumbers and carrots for quick probiotics. Submerge the vegetables completely in a 2% to 3% saltwater brine to keep oxygen out, which encourages beneficial bacteria to thrive. Within days, you will notice carbon dioxide bubbles forming—a sign of active fermentation. Store your fermented jars in a cool, dark pantry to enjoy gut-friendly food all year long.",
    readTime: "7 min read",
    image: "https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?auto=format&fit=crop&q=80&w=800",
    colSpan: "lg:col-span-4",
    isSpecial: false,
    textOnly: false,
    views: 0,
    created_at: "2026-06-18T13:00:00Z",
  },
  {
    category: "Storage",
    tagIcon: "ac_unit",
    tagClass: "text-secondary bg-surface-container-high/90 border border-outline-variant",
    title: "Mastering the Freezer: Prep & Freeze Guide",
    description: "Learn which foods freeze well, the correct blanching techniques, and how to organize your freezer to avoid freezer burn.",
    content: "Your freezer is a time machine for food, stopping bacterial growth in its tracks. However, freezing incorrectly can lead to freezer burn—dry, icy patches that ruin the taste and texture of your food. Mastering the freezer requires simple prep steps.\n\nFirst, blanch green vegetables like broccoli or spinach in boiling water for 1-2 minutes, then plunge them into ice water before freezing. This stops enzymes that degrade flavor and color. Second, lay fruits or berries flat on a baking sheet to freeze individually before transferring them to bags; this prevents them from sticking together in a solid block. Finally, use airtight, freezer-safe containers or vacuum-sealed bags to minimize air exposure. Label each container with the date so you always know what to eat first.",
    readTime: "5 min read",
    image: "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&q=80&w=800",
    colSpan: "lg:col-span-4",
    isSpecial: false,
    textOnly: false,
    views: 0,
    created_at: "2026-06-20T14:00:00Z",
  },
  {
    category: "Storage",
    tagIcon: "restaurant",
    tagClass: "text-secondary bg-surface-container-high/90 border border-outline-variant",
    title: "Ethylene Gas: The Silent Fruit Ripener",
    description: "Why storing apples near bananas speeds up spoilage, and how to group fruits and vegetables to keep them crisp.",
    content: "Have you ever wondered why your avocados go from rock-hard to mushy overnight when placed next to bananas? The culprit is ethylene gas, a natural plant hormone released as gas that triggers the ripening process in fruits and vegetables.\n\nSome fruits produce large amounts of ethylene gas, while other vegetables are highly sensitive to it. Storing ethylene-producers (such as apples, bananas, avocados, and tomatoes) next to ethylene-sensitive produce (like leafy greens, broccoli, carrots, and cucumbers) will cause the latter to rot quickly. To prevent this silent spoilage, group your produce strategically: keep bananas separate on a hook, store leafy greens in the crisper drawer away from tomatoes, and store potatoes and onions in separate dark containers.",
    readTime: "4 min read",
    image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&q=80&w=800",
    colSpan: "lg:col-span-4",
    isSpecial: false,
    textOnly: false,
    views: 0,
    created_at: "2026-06-22T15:00:00Z",
  },

  // ── COMMUNITY STORIES ARTICLES ──
  {
    category: "Community",
    tagIcon: "groups",
    tagClass: "text-primary bg-surface-container-high/90 border border-outline-variant",
    title: "The Logistics of Hope: How Excess Reaches Need",
    description: "A deep dive into the complex cold-chain logistics required to safely transport surplus food from commercial kitchens to community centers.",
    content: "Every day, commercial kitchens, hotels, and supermarkets end up with high-quality surplus food that is perfectly safe for consumption. However, getting this highly perishable food to community shelters and food banks requires precise logistical coordination.\n\nAt FoodLink, we deploy a smart routing system that connects food donors with volunteer couriers and community kitchens. Because prepared hot food has a strict safety window, our logistics network operates under a 4-hour rule. Couriers carry insulated cold-chain bags, recording the temperature of food at pickup and delivery. By optimizing routes using real-time traffic data and mapping local hubs, we ensure that excess food is converted into fresh, dignified meals for families in need. Safe logistics is the bridge between surplus and hunger.",
    readTime: "5 min read",
    image: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&q=80&w=800",
    colSpan: "lg:col-span-8",
    isSpecial: false,
    textOnly: false,
    views: 0,
    created_at: "2026-06-25T16:00:00Z",
  },
  {
    category: "Community",
    tagLabel: "Partner Spotlight",
    tagIcon: "inventory_2",
    tagClass: "text-secondary bg-white shadow-sm border border-outline-variant",
    title: "How 'The Daily Bread' Bakery Cut Waste to Zero",
    description: "An interview with head baker Sarah Jenkins on adopting predictive baking models and dynamic surplus routing.",
    content: "Baking is traditionally a business of abundance: customers expect shelves to be fully stocked with fresh bread and pastries until closing time. But this model generates significant daily waste. We sat down with Sarah Jenkins, head baker at 'The Daily Bread', to learn how they achieved zero waste.\n\n'We started by using predictive models that analyze past sales data, weather patterns, and local events to adjust our daily dough quantities,' Sarah explains. 'For the leftover baked goods we do produce, we list them on the FoodLink platform. Every evening, couriers collect the surplus bread and deliver it to nearby centers. By utilizing predictive modeling and partnering with local networks, we have completely eliminated our waste stream while supporting our community.'",
    readTime: "6 min read",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=800",
    colSpan: "lg:col-span-8",
    isSpecial: true,
    textOnly: false,
    views: 0,
    created_at: "2026-06-28T17:00:00Z",
  },
  {
    category: "Community",
    tagIcon: "volunteer_activism",
    tagClass: "text-primary bg-surface-container-high/90 border border-outline-variant",
    title: "Feeding 500: A Day at Hope Kitchen",
    description: "A moving story about how volunteer networks transformed commercial surplus food into 500 hot nutritious meals in downtown Jakarta.",
    content: "It is 6:00 AM at Hope Kitchen in downtown Jakarta, and the scent of freshly chopped garlic and ginger fills the air. Today, the kitchen team is preparing to serve hot meals to over 500 vulnerable individuals, using food sourced entirely from surplus donations.\n\n'Before we joined FoodLink, planning a menu was a daily guessing game,' says Chef Budi, the lead volunteer. 'Now, we receive real-time notifications about surplus ingredients from local hotels and supermarkets. Yesterday, we received 50kg of fresh chicken and prime organic vegetables that would have gone to waste. Our volunteer network quickly prepped, cooked, and packed these ingredients into warm, balanced boxes. Seeing the smiles of families receiving these meals makes every early morning worth it.'",
    readTime: "8 min read",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=800",
    colSpan: "lg:col-span-4",
    isSpecial: false,
    textOnly: false,
    views: 0,
    created_at: "2026-07-01T18:00:00Z",
  },
  {
    category: "Community",
    tagIcon: "agriculture",
    tagClass: "text-primary bg-surface-container-high/90 border border-outline-variant",
    title: "Rescuing Rural Harvests: The Farm Connection",
    description: "How rural farming collectives use FoodLink to donate secondary grade produce directly to soup kitchens.",
    content: "Food waste doesn't just happen in retail or home kitchens; it often starts at the farm. Farmers frequently discard secondary grade produce—often called 'ugly food' because it is oddly shaped or bruised—even though it is completely fresh and nutritious.\n\nBy partnering with rural farming collectives, FoodLink is changing this narrative. We coordinate bulk pickups of excess harvest directly from farms, bypass traditional commercial packaging requirements, and route the produce to local community kitchens. 'We are proud to see our hard work feeding families instead of compost piles,' says Pak Agus, a farming collective leader. Connecting agriculture directly with food rescue networks is a win-win for sustainability and hunger relief.",
    readTime: "6 min read",
    image: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=800",
    colSpan: "lg:col-span-4",
    isSpecial: false,
    textOnly: false,
    views: 0,
    created_at: "2026-07-04T19:00:00Z",
  }
];

export default function ResourcesPage() {
  const [articles, setArticles] = useState(DEFAULT_ARTICLES);
  const [activeFilter, setActiveFilter] = useState("All");
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [showAllArticles, setShowAllArticles] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [sortBy, setSortBy] = useState("newest");

  const articleOpenTimeRef = useRef(null);

  // Save reading duration if user leaves the page entirely
  useEffect(() => {
    return () => {
      saveReadDuration();
    };
  }, []);

  const saveReadDuration = () => {
    const session = articleOpenTimeRef.current;
    if (session && session.startTime) {
      const durationSeconds = Math.round((Date.now() - session.startTime) / 1000);
      
      // Save duration if stayed between 3 seconds and 30 minutes
      if (durationSeconds >= 3 && durationSeconds <= 1800) {
        if (session.articleId) {
          supabase
            .from("articles")
            .select("total_read_duration, read_duration_count")
            .eq("id", session.articleId)
            .single()
            .then(({ data: dbItem }) => {
              const currentTotal = dbItem ? (dbItem.total_read_duration || 0) : (session.total_read_duration || 0);
              const currentCount = dbItem ? (dbItem.read_duration_count || 0) : (session.read_duration_count || 0);

              const newTotal = currentTotal + durationSeconds;
              const newCount = currentCount + 1;

              // Update local state
              setArticles(prev =>
                prev.map(a => (a.id === session.articleId ? { ...a, total_read_duration: newTotal, read_duration_count: newCount } : a))
              );

              supabase
                .from("articles")
                .update({
                  total_read_duration: newTotal,
                  read_duration_count: newCount
                })
                .eq("id", session.articleId)
                .then(({ error }) => {
                  if (error) {
                    console.warn("Could not save duration to database:", error);
                  }
                });
            });
        } else {
          // Local fallback
          const newTotal = (session.total_read_duration || 0) + durationSeconds;
          const newCount = (session.read_duration_count || 0) + 1;
          setArticles(prev =>
            prev.map(a => (a.title === session.articleTitle ? { ...a, total_read_duration: newTotal, read_duration_count: newCount } : a))
          );
        }
      }
      articleOpenTimeRef.current = null;
    }
  };

  const getDisplayReadTime = (article) => {
    if (article.read_duration_count && article.read_duration_count > 0) {
      const avgSeconds = Math.round(article.total_read_duration / article.read_duration_count);
      if (avgSeconds < 60) {
        return `${avgSeconds} sec read`;
      } else {
        const avgMinutes = Math.round(avgSeconds / 60);
        return `${avgMinutes} min read`;
      }
    }
    // Fallback based on content length
    if (article.content) {
      const words = article.content.trim().split(/\s+/).length;
      const calculatedMinutes = Math.ceil(words / 200); // 200 WPM average reading speed
      return `${calculatedMinutes} min read`;
    }
    return article.readTime || "3 min read";
  };

  // Fetch articles from Supabase with automatic seed & update fallback
  useEffect(() => {
    const fetchAndSeedArticles = async () => {
      try {
        const { data, error } = await supabase
          .from("articles")
          .select("*")
          .order("created_at", { ascending: true });

        if (error) {
          console.warn("Could not query 'articles' table. Falling back to default articles.", error);
          setArticles(DEFAULT_ARTICLES);
          return;
        }

        if (data && data.length > 0) {
          // Merge database articles with DEFAULT_ARTICLES, using DEFAULT_ARTICLES as a fallback for missing/broken data!
          const merged = DEFAULT_ARTICLES.map(defaultArt => {
            const dbItem = data.find(item => item.title.toLowerCase() === defaultArt.title.toLowerCase());
            if (!dbItem) return defaultArt;
            
            // Validate image URL: must be non-empty and start with http/https
            const hasValidImage = dbItem.image && dbItem.image.startsWith("http");
            
            return {
              id: dbItem.id,
              category: dbItem.category || defaultArt.category,
              tagIcon: dbItem.tag_icon || defaultArt.tagIcon,
              tagClass: dbItem.tag_class || defaultArt.tagClass,
              tagLabel: dbItem.tag_label || defaultArt.tagLabel,
              title: dbItem.title || defaultArt.title,
              description: dbItem.description || defaultArt.description,
              content: dbItem.content || defaultArt.content,
              readTime: dbItem.read_time || defaultArt.readTime,
              image: hasValidImage ? dbItem.image : defaultArt.image,
              colSpan: dbItem.col_span || defaultArt.colSpan || "lg:col-span-4",
              isSpecial: dbItem.is_special !== undefined ? dbItem.is_special : defaultArt.isSpecial,
              textOnly: dbItem.text_only !== undefined ? dbItem.text_only : defaultArt.textOnly,
              views: dbItem.views !== undefined && dbItem.views !== null ? dbItem.views : (defaultArt.views || 0),
              total_read_duration: dbItem.total_read_duration !== undefined && dbItem.total_read_duration !== null ? dbItem.total_read_duration : 0,
              read_duration_count: dbItem.read_duration_count !== undefined && dbItem.read_duration_count !== null ? dbItem.read_duration_count : 0,
              created_at: dbItem.created_at || defaultArt.created_at
            };
          });
          setArticles(merged);

          // If the table doesn't have at least 12 articles, try seeding the missing ones in the background
          if (data.length < 12) {
            console.log("Database has fewer than 12 articles. Attempting to seed missing articles...");
            const missingArticles = DEFAULT_ARTICLES.filter(
              defaultArt => !data.some(dbItem => dbItem.title.toLowerCase() === defaultArt.title.toLowerCase())
            );
            
            if (missingArticles.length > 0) {
              const seedData = missingArticles.map(item => ({
                category: item.category,
                tag_icon: item.tagIcon,
                tag_class: item.tagClass,
                tag_label: item.tagLabel || null,
                title: item.title,
                description: item.description,
                content: item.content,
                read_time: item.readTime,
                image: item.image || null,
                col_span: item.colSpan || "lg:col-span-4",
                is_special: item.isSpecial || false,
                text_only: item.textOnly || false
              }));
              let { error: seedError } = await supabase.from("articles").insert(seedData);
              if (seedError && seedError.message && seedError.message.includes("content")) {
                const fallbackSeedData = seedData.map(({ content, ...rest }) => rest);
                await supabase.from("articles").insert(fallbackSeedData);
              }
            }
          }
        } else {
          // Table is empty, seed it
          console.log("Database 'articles' table is empty. Seeding initial 12 articles...");
          const seedData = DEFAULT_ARTICLES.map(item => ({
            category: item.category,
            tag_icon: item.tagIcon,
            tag_class: item.tagClass,
            tag_label: item.tagLabel || null,
            title: item.title,
            description: item.description,
            content: item.content,
            read_time: item.readTime,
            image: item.image || null,
            col_span: item.colSpan || "lg:col-span-4",
            is_special: item.isSpecial || false,
            text_only: item.textOnly || false
          }));

          let { error: seedError } = await supabase
            .from("articles")
            .insert(seedData);

          if (seedError && seedError.message && seedError.message.includes("content")) {
            console.warn("Seeding with 'content' column failed. Retrying without 'content' column...");
            const fallbackSeedData = seedData.map(({ content, ...rest }) => rest);
            const { error: retryError } = await supabase
              .from("articles")
              .insert(fallbackSeedData);
            if (retryError) {
              console.error("Retry seeding failed:", retryError);
            }
          } else if (seedError) {
            console.error("Error seeding articles:", seedError);
          }
          setArticles(DEFAULT_ARTICLES);
        }
      } catch (err) {
        console.warn("Failed to fetch/seed articles. Using default local articles.", err);
        setArticles(DEFAULT_ARTICLES);
      }
    };
    fetchAndSeedArticles();
  }, []);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (email.trim()) {
      const emailAddress = email.trim();
      try {
        const { error } = await supabase
          .from("newsletter_subscribers")
          .insert([{ email: emailAddress }]);

        if (error) {
          console.warn("Could not insert subscriber to database. Showing success fallback.", error);
        }

        // Send simulation email via Mailtrap
        const emailHtml = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
            <div style="background-color: #0f172a; color: #ffffff; padding: 24px; text-align: center;">
              <h1 style="margin: 0; font-size: 24px; font-weight: bold; letter-spacing: -0.5px;">FoodLink Community</h1>
              <p style="margin: 8px 0 0 0; font-size: 14px; opacity: 0.9;">New Newsletter Subscription</p>
            </div>
            <div style="padding: 32px; background-color: #ffffff; text-align: center;">
              <div style="width: 64px; height: 64px; background-color: #f0fdf4; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 24px;">
                <span style="color: #10b981; font-size: 32px; font-weight: bold; line-height: 64px;">✓</span>
              </div>
              <h2 style="margin-top: 0; color: #0f172a; font-size: 20px; font-weight: bold;">New Subscriber Joined!</h2>
              <p style="color: #475569; font-size: 15px; margin-bottom: 24px; line-height: 1.5;">
                We have a new member in our green community network who wants to receive weekly sustainability reports and food preservation tips.
              </p>
              
              <div style="background-color: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 8px; padding: 16px; display: inline-block; margin-bottom: 32px; font-size: 16px; color: #0f172a; font-weight: bold;">
                ${emailAddress}
              </div>

              <div style="border-top: 1px solid #f1f5f9; padding-top: 24px; margin-top: 24px;">
                <p style="color: #64748b; font-size: 12px;">
                  Received At: ${new Date().toLocaleString()}
                </p>
              </div>
            </div>
            <div style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 16px; text-align: center; color: #64748b; font-size: 12px;">
              This is an automated simulation message from FoodLink.
            </div>
          </div>
        `;

        const apiToken = import.meta.env.VITE_MAILTRAP_API_TOKEN;
        const inboxId = import.meta.env.VITE_MAILTRAP_INBOX_ID;

        await fetch(`/api-mailtrap/api/send/${inboxId}`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${apiToken}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            from: {
              email: "newsletter@foodlink.org",
              name: "FoodLink Newsletter"
            },
            to: [
              {
                email: "support@foodlink.org",
                name: "FoodLink Support"
              }
            ],
            subject: `[Newsletter] New Subscriber: ${emailAddress}`,
            html: emailHtml,
            text: `New newsletter subscriber: ${emailAddress} subscribed at ${new Date().toLocaleString()}`
          })
        });

      } catch (err) {
        console.warn("Error subscribing:", err);
      }
      setIsSubscribed(true);
      setEmail("");
    }
  };

  const handleArticleClick = async (article) => {
    setSelectedArticle(article);
    articleOpenTimeRef.current = {
      articleId: article.id,
      articleTitle: article.title,
      startTime: Date.now(),
      total_read_duration: article.total_read_duration || 0,
      read_duration_count: article.read_duration_count || 0
    };
    window.scrollTo({ top: 0, behavior: "instant" });

    if (article.id) {
      try {
        // Fetch latest views count first from the database
        const { data: latestArt } = await supabase
          .from("articles")
          .select("views")
          .eq("id", article.id)
          .single();

        const currentViews = latestArt ? (latestArt.views || 0) : (article.views || 0);
        const nextViews = currentViews + 1;

        // Increment locally so the UI is instantaneous
        setArticles(prev =>
          prev.map(a => (a.id === article.id ? { ...a, views: nextViews } : a))
        );
        setSelectedArticle(prev => (prev ? { ...prev, views: nextViews } : prev));

        // Increment in Supabase
        const { error } = await supabase
          .from("articles")
          .update({ views: nextViews })
          .eq("id", article.id);

        if (error) {
          console.warn("Could not increment views in database:", error);
        }
      } catch (err) {
        console.warn("Error incrementing views:", err);
      }
    } else {
      // Local fallback increment
      setArticles(prev =>
        prev.map(a => (a.title === article.title ? { ...a, views: (a.views || 0) + 1 } : a))
      );
      setSelectedArticle(prev => (prev ? { ...prev, views: (prev.views || 0) + 1 } : prev));
    }
  };

  const filteredArticles =
    activeFilter === "All"
      ? articles
      : articles.filter((a) => a.category.toLowerCase().includes(activeFilter.toLowerCase()) || activeFilter.toLowerCase().includes(a.category.toLowerCase()));

  const sortedArticles = [...filteredArticles].sort((a, b) => {
    if (sortBy === "newest") {
      const dateA = a.created_at ? new Date(a.created_at) : new Date(0);
      const dateB = b.created_at ? new Date(b.created_at) : new Date(0);
      return dateB - dateA;
    } else {
      const viewsA = a.views || 0;
      const viewsB = b.views || 0;
      return viewsB - viewsA;
    }
  });

  // Slice articles based on showAllArticles toggle state
  const limit = showAllArticles ? sortedArticles.length : 6;
  const displayedArticles = sortedArticles.slice(0, limit);

  // Detail View of a single selected article
  if (selectedArticle) {
    return (
      <main className="flex-grow bg-slate-50 py-12 md:py-16">
        <div className="px-margin-mobile md:px-margin-desktop max-w-3xl mx-auto">
          {/* Back button with smooth transition back to the article grid section */}
          <button
            onClick={() => {
              saveReadDuration();
              setSelectedArticle(null);
              // Wait slightly for DOM to render the grid, then scroll directly to `#articles-grid`
              setTimeout(() => {
                document.getElementById("articles-grid")?.scrollIntoView({ behavior: "instant" });
              }, 30);
            }}
            className="flex items-center gap-2 text-primary font-semibold hover:text-primary-dark mb-8 group cursor-pointer"
          >
            <span className="material-symbols-outlined group-hover:-translate-x-1 transition-transform">
              arrow_back
            </span>
            Back to Articles
          </button>

          {/* Article Full Page Card */}
          <article className="bg-white rounded-3xl shadow-level-3 border border-outline-variant overflow-hidden animate-scale-up">
            {/* Cover image */}
            {selectedArticle.image && (
              <div className="w-full h-80 md:h-[450px] relative">
                <img
                  src={selectedArticle.image}
                  alt={selectedArticle.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                <div
                  className={`absolute top-6 left-6 px-3 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1 backdrop-blur bg-white/90 text-on-surface`}
                >
                  <span className="material-symbols-outlined text-[14px]">
                    {selectedArticle.tagIcon}
                  </span>{" "}
                  {selectedArticle.category}
                </div>
              </div>
            )}

            <div className="p-8 md:p-12">
              <div className="flex items-center gap-4 text-xs text-on-surface-variant mb-4 font-semibold">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">visibility</span>
                  {selectedArticle.views || 0} views
                </span>
                <span>•</span>
                <span>Published recently</span>
              </div>
              <h1 className="font-headline-xl text-headline-xl text-on-surface mb-6 leading-tight">
                {selectedArticle.title}
              </h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant italic mb-8 border-l-4 border-primary pl-4">
                "{selectedArticle.description}"
              </p>
              
              {/* Body text with whitespace pre-line to format paragraphs nicely */}
              <div className="font-body-md text-body-md text-on-surface-variant space-y-6 leading-relaxed whitespace-pre-line">
                {selectedArticle.content}
              </div>
            </div>
          </article>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-grow">
      {/* ══ 1. BLOG: Featured Guide Hero ══ */}
      <section className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-center">
          <div className="lg:col-span-5 flex flex-col gap-6 order-2 lg:order-1">
            <div className="inline-flex items-center gap-2 bg-surface-container-low px-3 py-1 rounded-full w-fit">
              <span className="material-symbols-outlined text-[16px] text-primary">
                star
              </span>
              <span className="font-label-sm text-label-sm text-primary uppercase tracking-wider">
                Featured Guide
              </span>
            </div>
            <h2 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface">
              Reducing Food Waste at Home: Practical Tips for Every Kitchen
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl">
              Discover actionable strategies to extend the life of your
              groceries, organize your fridge effectively, and transform
              leftovers into delicious meals.
            </p>
            <div className="flex items-center gap-4 pt-4">
              <button 
                onClick={() => {
                  document.getElementById("articles-grid")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="font-label-md text-label-md bg-primary text-on-primary px-6 py-3 rounded-full hover:bg-primary-dark hover:scale-[1.02] active:scale-[0.98] transition-all shadow-sm flex items-center gap-2 cursor-pointer"
              >
                Read Article{" "}
                <span className="material-symbols-outlined text-[18px]">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>
          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-level-2 border border-outline-variant bg-surface-container">
              <img
                alt="Fresh vegetables and groceries arranged neatly on a kitchen counter"
                className="w-full h-full object-cover object-center"
                src={blogFeaturedIllustration}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ══ 3. BLOG: Filter + Articles Grid ══ */}
      <section id="articles-grid" className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto py-16 scroll-mt-24">
        <div className="flex flex-col xl:flex-row xl:justify-between xl:items-center gap-6 pb-8 border-b border-outline-variant mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <h2 className="font-headline-xl text-headline-xl text-on-surface">
              Insights &amp; Articles
            </h2>
            <div className="flex flex-wrap gap-2 items-center sm:ml-4">
              <span className="font-label-sm text-label-sm text-on-surface-variant mr-2">
                Filter:
              </span>
              {[
                { key: "All", label: "All Topics", icon: null },
                { key: "Sustainability", label: "Sustainability", icon: "eco" },
                { key: "Storage", label: "Storage Tips", icon: "kitchen" },
                { key: "Community", label: "Community Stories", icon: "groups" },
              ].map((f) => (
                <button
                  key={f.key}
                  className={`px-4 py-1.5 rounded-full font-label-sm text-label-sm border border-outline-variant hover:bg-surface-variant transition-colors flex items-center gap-1.5 cursor-pointer ${activeFilter === f.key ? "bg-surface-container-high text-primary font-semibold border-primary/20" : "bg-surface text-on-surface-variant"}`}
                  onClick={() => {
                    setActiveFilter(f.key);
                    setShowAllArticles(false);
                  }}
                >
                  {f.icon && (
                    <span className="material-symbols-outlined text-[14px]">
                      {f.icon}
                    </span>
                  )}
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex items-center gap-3 self-start xl:self-auto">
            <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">sort</span>
              Sort by:
            </span>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none pr-10 pl-4 py-2 rounded-full font-label-sm text-label-sm border border-outline-variant bg-white text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent cursor-pointer shadow-sm min-w-[160px]"
              >
                <option value="newest">Latest Uploaded</option>
                <option value="most-read">Most Read</option>
              </select>
              <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant text-[18px]">
                unfold_more
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-gutter">
          {displayedArticles.map((article) => {
            if (article.textOnly)
              return (
                <article
                  key={article.id || article.title}
                  onClick={() => handleArticleClick(article)}
                  className="lg:col-span-4 bg-white rounded-2xl border border-outline-variant shadow-level-2 overflow-hidden hover:-translate-y-1 transition-all duration-300 group cursor-pointer flex flex-col h-full"
                >
                  <div className="p-6 md:p-8 flex flex-col flex-grow justify-between">
                    <div>
                      <div
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-label-sm text-label-sm mb-4 ${article.tagClass}`}
                      >
                        <span className="material-symbols-outlined text-[14px]">
                          {article.tagIcon}
                        </span>{" "}
                        {article.category}
                      </div>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface mb-3 group-hover:text-primary transition-colors font-bold line-clamp-2">
                        {article.title}
                      </h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-3">
                        {article.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-6 pt-4 border-t border-outline-variant">
                      <div className="flex items-center gap-3 font-label-sm text-label-sm text-on-surface-variant">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">visibility</span>
                          {article.views || 0} views
                        </span>
                      </div>
                      <span className="material-symbols-outlined text-primary group-hover:translate-x-1 transition-transform">
                        arrow_forward
                      </span>
                    </div>
                  </div>
                </article>
              );

            if (article.isSpecial)
              return (
                <article
                  key={article.id || article.title}
                  onClick={() => handleArticleClick(article)}
                  className="lg:col-span-4 bg-surface-container-low rounded-2xl border border-outline-variant shadow-level-2 overflow-hidden hover:-translate-y-1 transition-all duration-300 group cursor-pointer flex flex-col h-full"
                >
                  <div className="w-full h-48 overflow-hidden bg-primary/10 relative flex items-center justify-center">
                    <span className="material-symbols-outlined text-[64px] text-primary opacity-50 group-hover:scale-110 transition-transform duration-500">
                      restaurant
                    </span>
                    <div
                      className={`absolute top-4 left-4 backdrop-blur px-3 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1 ${article.tagClass}`}
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {article.tagIcon}
                      </span>{" "}
                      {article.tagLabel || article.category}
                    </div>
                  </div>
                  <div className="p-6 flex flex-col flex-grow justify-between">
                    <div>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface mb-3 group-hover:text-primary transition-colors font-bold line-clamp-2">
                        {article.title}
                      </h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mb-6 line-clamp-3">
                        {article.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-outline-variant">
                      <div className="flex items-center gap-3 font-label-sm text-label-sm text-on-surface-variant">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">visibility</span>
                          {article.views || 0} views
                        </span>
                      </div>
                      <span className="material-symbols-outlined text-primary group-hover:translate-x-1 transition-transform">
                        arrow_forward
                      </span>
                    </div>
                  </div>
                </article>
              );

            return (
              <article
                key={article.id || article.title}
                onClick={() => handleArticleClick(article)}
                className="lg:col-span-4 bg-white rounded-2xl border border-outline-variant shadow-level-2 overflow-hidden hover:-translate-y-1 transition-all duration-300 group cursor-pointer flex flex-col h-full"
              >
                <div className="w-full h-48 overflow-hidden bg-surface-container-low relative">
                  <img
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    src={article.image}
                  />
                  <div
                    className={`absolute top-4 left-4 backdrop-blur px-3 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1 ${article.tagClass}`}
                  >
                    <span className="material-symbols-outlined text-[14px]">
                      {article.tagIcon}
                    </span>{" "}
                    {article.category}
                  </div>
                </div>
                <div className="p-6 flex flex-col flex-grow justify-between">
                  <div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface mb-3 group-hover:text-primary transition-colors font-bold line-clamp-2">
                      {article.title}
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mb-6 line-clamp-3">
                      {article.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-outline-variant">
                    <div className="flex items-center gap-3 font-label-sm text-label-sm text-on-surface-variant">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">visibility</span>
                        {article.views || 0} views
                      </span>
                    </div>
                    <span className="material-symbols-outlined text-primary group-hover:translate-x-1 transition-transform">
                      arrow_forward
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {sortedArticles.length > 6 && (
          <div className="mt-12 flex justify-center">
            <button 
              onClick={() => setShowAllArticles(prev => !prev)}
              className="font-label-md text-label-md px-6 py-3 rounded-full border-2 border-primary text-primary hover:bg-primary/5 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer font-semibold shadow-sm"
            >
              {showAllArticles ? (
                <>
                  See Less Articles{" "}
                  <span className="material-symbols-outlined">expand_less</span>
                </>
              ) : (
                <>
                  See More Articles{" "}
                  <span className="material-symbols-outlined">expand_more</span>
                </>
              )}
            </button>
          </div>
        )}
      </section>

      {/* ══ 4. Newsletter ══ */}
      <section className="bg-surface-container-high py-16 md:py-24 border-t border-outline-variant relative overflow-hidden">
        <div className="absolute -left-10 top-10 opacity-20 pointer-events-none">
          <span
            className="material-symbols-outlined text-[120px] text-primary"
            style={{ fontVariationSettings: "'FILL' 0, 'wght' 200" }}
          >
            local_dining
          </span>
        </div>
        <div className="absolute -right-10 bottom-10 opacity-20 pointer-events-none">
          <span
            className="material-symbols-outlined text-[120px] text-secondary"
            style={{ fontVariationSettings: "'FILL' 0, 'wght' 200" }}
          >
            shopping_basket
          </span>
        </div>
        <div className="max-w-2xl mx-auto px-margin-mobile text-center relative z-10">
          <span
            className="material-symbols-outlined text-[48px] text-primary mb-4"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            mail
          </span>
          <h2 className="font-headline-xl text-headline-xl text-on-surface mb-4">
            Stay Informed, Reduce Waste
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mb-8">
            Join our community newsletter for weekly tips on food preservation,
            sustainability news, and stories of impact from the FoodLink
            network.
          </p>
          {isSubscribed ? (
            <div className="bg-white/80 border border-primary/20 text-primary p-4 rounded-full font-bold text-center inline-flex items-center gap-2 px-8 shadow-sm">
              <span className="material-symbols-outlined">check_circle</span>
              Thank you! You have successfully subscribed.
            </div>
          ) : (
            <form
              className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
              onSubmit={handleSubscribe}
            >
              <input
                className="flex-grow px-4 py-3 rounded-full border border-outline-variant bg-white text-on-surface focus:outline-none focus:ring-2 focus:ring-primary font-body-md text-body-md shadow-sm"
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                required
                type="email"
                value={email}
              />
              <button
                className="font-label-md text-label-md bg-primary text-on-primary px-8 py-3 rounded-full hover:bg-primary-dark hover:scale-[1.02] active:scale-[0.98] transition-all shadow-sm whitespace-nowrap cursor-pointer"
                type="submit"
              >
                Subscribe
              </button>
            </form>
          )}
          <p className="font-label-sm text-label-sm text-on-surface-variant mt-4 opacity-70">
            We respect your inbox. Unsubscribe anytime.
          </p>
        </div>
      </section>
    </main>
  );
}
