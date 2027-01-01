package com.freshcuts.config;

import com.freshcuts.entity.*;
import com.freshcuts.entity.enums.*;
import com.freshcuts.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Component
public class DataSeeder implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final ProductReviewRepository reviewRepository;
    private final ServiceableZoneRepository zoneRepository;
    private final CouponRepository couponRepository;
    private final UserRepository userRepository;
    private final UserAddressRepository addressRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            CategoryRepository categoryRepository,
            ProductRepository productRepository,
            ProductReviewRepository reviewRepository,
            ServiceableZoneRepository zoneRepository,
            CouponRepository couponRepository,
            UserRepository userRepository,
            UserAddressRepository addressRepository,
            PasswordEncoder passwordEncoder) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.reviewRepository = reviewRepository;
        this.zoneRepository = zoneRepository;
        this.couponRepository = couponRepository;
        this.userRepository = userRepository;
        this.addressRepository = addressRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedUsers();
        seedZones();
        seedCoupons();
        seedCatalog();
    }

    private void seedUsers() {
        if (userRepository.findByEmailIgnoreCase("aarav@freshcuts.in").isEmpty()) {
            User customer = new User();
            customer.setFullName("Aarav Sharma");
            customer.setEmail("aarav@freshcuts.in");
            customer.setPhone("9876543210");
            customer.setPasswordHash(passwordEncoder.encode("Fresh@123"));
            customer.setRole(UserRole.CUSTOMER);
            customer.setPreferredPincode("560001");
            User savedCustomer = userRepository.save(customer);

            UserAddress home = new UserAddress();
            home.setUser(savedCustomer);
            home.setLabel("HOME");
            home.setRecipientName("Aarav Sharma");
            home.setPhone("9876543210");
            home.setAddressLine1("402, Rosewood Residency, 12th Main");
            home.setAddressLine2("Indiranagar");
            home.setLandmark("Near Metro Station");
            home.setCity("Bengaluru");
            home.setState("Karnataka");
            home.setPincode("560001");
            home.setDefault(true);
            addressRepository.save(home);
        }

        if (userRepository.findByEmailIgnoreCase("admin@freshcuts.in").isEmpty()) {
            User admin = new User();
            admin.setFullName("FreshCuts Store Manager");
            admin.setEmail("admin@freshcuts.in");
            admin.setPhone("9900112233");
            admin.setPasswordHash(passwordEncoder.encode("Admin@123"));
            admin.setRole(UserRole.ADMIN);
            admin.setPreferredPincode("560001");
            userRepository.save(admin);
        }
    }

    private void seedZones() {
        List<ServiceableZone> zones = List.of(
                zone("560001", "Bengaluru", "MG Road, Domlur & Indiranagar", 30, true, "499", "39"),
                zone("560034", "Bengaluru", "Koramangala", 30, true, "499", "39"),
                zone("560102", "Bengaluru", "HSR Layout", 35, true, "499", "39"),
                zone("110001", "Delhi NCR", "Connaught Place, New Delhi", 35, true, "499", "39"),
                zone("122002", "Delhi NCR", "DLF Phase 1-3, Gurugram", 30, true, "499", "39"),
                zone("201301", "Delhi NCR", "Sector 18, Noida", 35, true, "499", "39"),
                zone("500001", "Hyderabad", "Banjara Hills & Jubilee", 30, true, "499", "39"),
                zone("500072", "Hyderabad", "KPHB Phase 1 & Kukatpally", 30, true, "499", "39"),
                zone("160001", "Chandigarh", "Sector 17 & Sector 22", 40, true, "499", "39"),
                zone("134109", "Panchkula", "Sector 5 & Sector 9", 45, true, "499", "39"),
                zone("160055", "Mohali", "Phase 3B2 & Sector 70", 40, true, "499", "39"),
                zone("400001", "Mumbai", "Fort, Colaba & Marine Lines", 30, true, "499", "39"),
                zone("400050", "Mumbai", "Bandra West & Khar", 30, true, "499", "39"),
                zone("411001", "Pune", "Koregaon Park & Camp", 35, true, "499", "39"),
                zone("600001", "Chennai", "Adyar, Mylapore & T Nagar", 40, true, "499", "39"),
                zone("641001", "Coimbatore", "RS Puram & Race Course", 45, true, "499", "39"),
                zone("302001", "Jaipur", "C-Scheme & Malviya Nagar", 45, true, "499", "39"),
                zone("682001", "Cochin", "Fort Kochi & Edappally", 45, true, "499", "39"),
                zone("520001", "Vijayawada", "Benz Circle & MG Road", 45, true, "499", "39"),
                zone("530001", "Visakhapatnam", "MVP Colony & Beach Road", 45, true, "499", "39"),
                zone("700001", "Kolkata", "Park Street & Salt Lake", 35, true, "499", "39"),
                zone("226001", "Lucknow", "Hazratganj & Gomti Nagar", 45, true, "499", "39"),
                zone("208001", "Kanpur", "Swaroop Nagar & Civil Lines", 45, true, "499", "39"),
                zone("440001", "Nagpur", "Dharampeth & Civil Lines", 45, true, "499", "39")
        );
        for (ServiceableZone z : zones) {
            if (zoneRepository.findByPincodeAndActiveTrue(z.getPincode()).isEmpty()) {
                zoneRepository.save(z);
            }
        }
    }

    private ServiceableZone zone(String pin, String city, String area, int eta, boolean express, String freeMin, String fee) {
        ServiceableZone z = new ServiceableZone();
        z.setPincode(pin);
        z.setCity(city);
        z.setAreaName(area);
        z.setExpressEtaMinutes(eta);
        z.setExpressAvailable(express);
        z.setMinFreeDeliveryAmount(new BigDecimal(freeMin));
        z.setDeliveryFee(new BigDecimal(fee));
        z.setActive(true);
        return z;
    }

    private void seedCoupons() {
        List<Coupon> coupons = List.of(
                coupon("FIRSTMEAT", "20% Off First Order", "Flat 20% off up to ₹150 on orders above ₹299",
                        DiscountType.PERCENTAGE, "20", "299", "150"),
                coupon("FRESH15", "15% Weekend Feast", "Save 15% up to ₹200 on orders above ₹599",
                        DiscountType.PERCENTAGE, "15", "599", "200"),
                coupon("FLAT100", "Flat ₹100 Off", "Instant ₹100 off on orders above ₹799",
                        DiscountType.FLAT, "100", "799", "100"),
                coupon("SEAFOOD75", "₹75 Off Seafood & Combos", "Save ₹75 on cart value ₹499+",
                        DiscountType.FLAT, "75", "499", "75")
        );
        for (Coupon c : coupons) {
            if (couponRepository.findByCodeIgnoreCaseAndActiveTrue(c.getCode()).isEmpty()) {
                couponRepository.save(c);
            }
        }
    }

    private Coupon coupon(String code, String title, String desc, DiscountType type, String val, String min, String max) {
        Coupon c = new Coupon();
        c.setCode(code);
        c.setTitle(title);
        c.setDescription(desc);
        c.setDiscountType(type);
        c.setDiscountValue(new BigDecimal(val));
        c.setMinOrderAmount(new BigDecimal(min));
        c.setMaxDiscountAmount(new BigDecimal(max));
        c.setActive(true);
        c.setValidUntil(LocalDate.now().plusYears(2));
        return c;
    }

    private void seedCatalog() {
        Category chicken = upsertCat("Chicken", "chicken", "Antibiotic-free & farm fresh",
                "Juicy curry cuts, boneless breasts, drumsticks, wings & speciality cuts.",
                "https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=800&q=80",
                "Drumstick", "30 Min Delivery", "Curry Cuts,Boneless & Mince,Speciality Cuts,Offals,Combos", 1);

        Category mutton = upsertCat("Mutton", "mutton", "Pasture-raised tender goat & lamb",
                "Rich, succulent goat curry cuts, chops, ribs, soup bones & finely minced keema.",
                "https://images.unsplash.com/photo-1603048297172-c92544798d5a?auto=format&fit=crop&w=800&q=80",
                "Flame", "Prime Cuts", "Curry Cut,Combos,Boneless & Mince,Speciality Cuts,Liver & More,Premium Cuts", 2);

        Category seafood = upsertCat("Fish & Seafood", "fish-seafood", "Same-day river & ocean catch",
                "Chemical-free Surmai, Rohu, Pomfret, Salmon, and cleaned prawns & crabs.",
                "https://images.unsplash.com/photo-1534604973900-c43ab4c2e0ab?auto=format&fit=crop&w=800&q=80",
                "Fish", "Same-Day Catch", "Freshwater,Seawater,Prawns & Crabs", 3);

        Category prawnsCrabs = upsertCat("Prawns & Crabs", "prawns-crabs", "Cleaned, deveined & ocean fresh",
                "Small, medium & large coastal prawns and meaty blue crabs.",
                "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=800&q=80",
                "Fish", "Cleaned & Deveined", "Crabs,Small Prawns,Medium Prawns,Large Prawns", 4);

        Category eggs = upsertCat("Eggs", "eggs", "Farm-fresh white, brown & country eggs",
                "Naturally laid, crack-resistant, sanitized packs delivered unbroken.",
                "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=800&q=80",
                "Egg", "Farm Fresh", "Classic Eggs,Speciality Eggs,Combos Eggs", 5);

        Category rtc = upsertCat("Ready to Cook", "ready-to-cook", "Chef-marinated, 8-min pan-ready",
                "Zero-prep tandoori marinades, heat & eat, momos, crispy snacks & curries.",
                "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=800&q=80",
                "ChefHat", "Ready in 8m", "Kebab & Starters,Heat & Eat,Cooked Breast,Momos,Crispy snacks,Curries,Wings,Burger Patties", 6);

        Category kebabs = upsertCat("Kebab & Starters", "kebab-starters", "Authentic seekh, tikka & galouti",
                "Skewered & slow-spiced chicken and mutton starters ready for pan or air-fryer.",
                "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80",
                "Sparkles", "Party Favorite", "Kebab & starters,Tandoor", 7);

        Category momos = upsertCat("Momos", "momos", "Steamed, pan-fried & Jhol momos",
                "Juicy chicken & cheese, classic Himalayan and loaded sizzl momos ready in 6 mins.",
                "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80",
                "Sparkles", "6-Min Momos", "Chicken Momos,Jhol & Loaded Momos", 8);

        Category coldCuts = upsertCat("Cold Cuts", "cold-cuts", "Artisanal salamis, sausages & hams",
                "Smoked, herb-cured & ready-to-eat gourmet breakfast sausages, frankfurters & deli slices.",
                "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=800&q=80",
                "Utensils", "Ready to Eat", "Sausages,Frankfurters,Lyoners,Salamis,Breakfast Specials", 9);

        Category spreads = upsertCat("Spreads", "spreads", "Chunky real-meat sandwich spreads",
                "Zero artificial preservatives, loaded with real roasted chicken chunks & eggs.",
                "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80",
                "Sandwich", "No Preservatives", "Chicken,Egg,Breakfast Specials", 10);

        Category crispySnacks = upsertCat("Crispy Snacks & Wings", "crispy-snacks-wings", "Crunchy tenders, wings & fries",
                "Panko-crusted chicken tenders, nuggets & glazed wings for instant snacking.",
                "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80",
                "Flame", "Crunchy Bites", "Chicken,Fish & Seafood", 11);

        Category wingsPatty = upsertCat("Wings & Burger Patty", "wings-burger-patty", "Juicy wings & seared patties",
                "Marinated wingettes & herb-seasoned burger patties ready for grill or skillet.",
                "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=800&q=80",
                "Flame", "Grill Ready", "Wings,Burger Patty", 12);

        Category curriesMasalas = upsertCat("Curries & Masalas", "curries-masalas", "Chef meal kits & spice blends",
                "Simmer-ready curry kits & slow-roasted regional meat masalas.",
                "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80",
                "ChefHat", "Meal Kits", "Curries,Masalas", 13);

        Category meatMasala = upsertCat("Meat Masala", "meat-masalas", "Slow-roasted regional spice blends",
                "Chef-crafted chicken, mutton, fish & all-purpose meat masalas with zero fillers.",
                "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80",
                "Sparkles", "Pure Spices", "Combos,Chicken,Mutton,Fish,All Purpose", 14);

        Category combos = upsertCat("Combos", "combos", "Value bundles & family feast packs",
                "Curated meat, seafood, egg & starter combos at up to 25% savings.",
                "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
                "Award", "Save up to 25%", "Chicken Combos,Party Combos,Breakfast Combos", 15);

        Category liverMore = upsertCat("Liver & More", "liver-more", "Cleaned chicken & mutton offals",
                "Nutrient-dense liver, gizzard, mutton paya & soup bones trimmed clean.",
                "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=800&q=80",
                "Drumstick", "Cleaned Offals", "Mutton,Chicken", 16);

        Category biryaniKebab = upsertCat("Biryani & Kebab", "biryani-kebab", "Dum biryani cuts & smoky kebabs",
                "Succulent bone-in dum biryani cuts & royal Mughlai seekh/galouti starters.",
                "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
                "Award", "Dum Specials", "Kebab,Tandoor,Combos", 17);

        Category partyStarters = upsertCat("Party Starters", "party-starters", "House parties & match-time munchies",
                "Crowd-pleasing tikkas, lollipops, seekh kebabs & crispy wings.",
                "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80",
                "Sparkles", "Hosting Hits", "House Parties,Match Time Munchies,Barbeque at Home", 18);

        Category weekendSpecials = upsertCat("Weekend Specials", "weekend-specials", "Feast cuts & 8-min starters",
                "Fresh mutton curry cuts, surmai steaks, biryani cuts & ready marinades.",
                "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80",
                "Award", "Weekend Hits", "Fish & Seafood,Mutton,Ready in Minutes", 19);

        Category bestsellersCat = upsertCat("Bestsellers", "bestsellers", "Most loved across India",
                "Top-rated everyday cuts, prawns, eggs, spreads & marinated starters.",
                "https://images.unsplash.com/photo-1587593810167-a84920ea0781?auto=format&fit=crop&w=800&q=80",
                "Sparkles", "Top Rated", "Chicken,Mutton,Fish & Seafood,Ready to Cook,Eggs", 20);

        Category plantBased = upsertCat("Plant Based", "plant-based", "UnCrave meat-style plant protein",
                "100% vegetarian high-protein kebabs, nuggets & patties crafted for meat lovers.",
                "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
                "Leaf", "High Protein", "Plant Kebabs,Plant Patties", 21);

        // CHICKEN
        Product p1 = upsertProd("FC-CHK-001", "Chicken Curry Cut - Small Pieces", "chicken-curry-cut-small",
                "Juicy skinless bone-in pieces trimmed for everyday homestyle curries",
                chicken, "Curry Cuts",
                "Freshly cut, skinless bone-in chicken pieces sourced from bio-secure farms. Ideal for classic Indian gravies, masala & stews.",
                "Includes breast, leg, thigh & wing cuts in uniform bite-sized pieces.",
                "Raised in bio-security zones; antibiotic-residue free, hormone-free, raised on vegetarian feed.",
                "Store chilled at 0°C – 4°C. Consume within 48 hours. Do not freeze.",
                "Marinate with turmeric & curd for 20 mins before slow simmering.",
                "100% Fresh Chicken",
                620, 500, "500 g", "12–18 Pieces", "Serves 4",
                BoneType.BONE_IN, "Small Cuts • Curry Cut", SpiceLevel.NONE, 0,
                "233", "184", 30, true, "Delivery in 30 mins", true, true, false,
                "4.85", 2480, 145, "127,21.6,4.5,0.0",
                "https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=900&q=80",
                "bestsellers,weekend-specials,under-249");

        upsertProd("FC-CHK-002", "Chicken Breast - Boneless", "chicken-breast-boneless",
                "Lean, tender skinless fillets packed with pure protein",
                chicken, "Boneless & Mince",
                "Cleanly trimmed boneless, skinless chicken breasts with zero fat wastage. Perfect for grilling, stir-fries & meal prep.",
                "2–3 whole succulent breast fillets, uniform thickness for even cooking.",
                "150+ safety & quality checks; chilled at 0°C–4°C from farm to kitchen.",
                "Keep refrigerated at 0°C – 4°C. Best consumed within 2 days.",
                "Pound lightly and sear 4 mins per side for ultra-juicy grilled fillets.",
                "100% Fresh Chicken Breast",
                560, 450, "450 g", "2–3 Fillets", "Serves 3",
                BoneType.BONELESS, "Boneless Fillet", SpiceLevel.NONE, 0,
                "279", "239", 30, true, "Delivery in 30 mins", true, true, false,
                "4.90", 3120, 110, "114,23.1,2.2,0.0",
                "https://images.unsplash.com/photo-1587593810167-a84920ea0781?auto=format&fit=crop&w=900&q=80",
                "bestsellers,under-249");

        upsertProd("FC-CHK-003", "Chicken Boneless Mini Bites", "chicken-mini-bites-boneless",
                "Bite-sized tender breast cubes for tikka, pasta & chilli chicken",
                chicken, "Boneless & Mince",
                "Uniform 1-inch boneless cubes cut from prime breast meat for quick cooking and maximum flavor absorption.",
                "Hand-diced cubes with zero bone splinters.",
                "Antibiotic-free farm poultry, vacuum-chilled within 2 hours of processing.",
                "Store at 0°C – 4°C. Use within 48 hours.",
                "Toss in cornflour & chilli paste for crisp 10-minute Chilli Chicken.",
                "100% Fresh Chicken",
                320, 250, "250 g", "18–26 Pieces", "Serves 2",
                BoneType.BONELESS, "Boneless Cubes", SpiceLevel.NONE, 0,
                "185", "155", 30, true, "Delivery in 30 mins", false, true, false,
                "4.78", 940, 85, "116,22.8,2.4,0.0",
                "https://images.unsplash.com/photo-1615557960916-5f4791effe9d?auto=format&fit=crop&w=900&q=80",
                "under-249");

        upsertProd("FC-CHK-004", "Chicken Tangdi / Drumsticks (Pack of 6)", "chicken-drumsticks-tangdi",
                "Meaty, scored drumsticks ready for tandoor, air-fryer or gravy",
                chicken, "Speciality Cuts",
                "Plump, skinless whole chicken drumsticks trimmed cleanly for festive tikkas, roasted tangdi & rich kormas.",
                "6 whole bone-in leg drumsticks, trimmed knuckles.",
                "Raised without growth promoters; 100% cold-chain verified.",
                "Store chilled at 0°C – 4°C.",
                "Make shallow slashes on the meat so marinade reaches the bone.",
                "100% Fresh Chicken Legs",
                650, 500, "500 g", "6 Pieces", "Serves 3–4",
                BoneType.BONE_IN, "Drumsticks", SpiceLevel.NONE, 0,
                "259", "219", 30, true, "Delivery in 30 mins", true, false, false,
                "4.82", 1410, 70, "156,19.8,8.2,0.0",
                "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=900&q=80",
                "bestsellers,party-starters,under-249");

        upsertProd("FC-CHK-005", "Chicken Lollipop - Frenched", "chicken-lollipop-frenched",
                "Cleanly frenched wingettes ready for crispy Indo-Chinese starters",
                chicken, "Speciality Cuts",
                "Expertly frenched chicken winglets pushed neatly down to form classic appetizer lollipops.",
                "10 uniform frenched wing pieces with clean bone handle.",
                "Freshly cut & hygienically packed without added water.",
                "Store at 0°C – 4°C.",
                "Coat in ginger-garlic, soy & Kashmiri chilli; fry until crisp.",
                "100% Fresh Chicken Wings",
                520, 400, "400 g", "10 Pieces", "Serves 3",
                BoneType.BONE_IN, "Frenched Lollipop", SpiceLevel.NONE, 0,
                "239", "199", 30, true, "Delivery in 30 mins", false, true, false,
                "4.75", 760, 60, "165,18.9,9.5,0.0",
                "https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=900&q=80",
                "party-starters,under-249");

        upsertProd("FC-CHK-006", "Chicken Liver & Gizzard Combo", "chicken-liver-gizzard",
                "Cleaned, washed & vein-trimmed nutrient-dense organ cuts",
                liverMore, "Chicken",
                "Rich in iron & B-vitamins, carefully cleaned and trimmed for pepper fry & traditional roast.",
                "Equal balance of tender liver lobes and cleaned gizzards.",
                "Inspected by certified veterinarians at source.",
                "Store at 0°C – 4°C. Cook same day for peak freshness.",
                "Saute with cracked black pepper, curry leaves & shallots.",
                "100% Fresh Chicken Liver & Gizzard",
                480, 350, "350 g", "14–18 Pieces", "Serves 2–3",
                BoneType.BONELESS, "Organ Cuts", SpiceLevel.NONE, 0,
                "139", "115", 30, true, "Delivery in 30 mins", false, false, false,
                "4.65", 420, 50, "128,18.5,4.9,1.2",
                "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=900&q=80",
                "chicken,under-249");

        // MUTTON
        Product p7 = upsertProd("FC-MUT-001", "Goat Curry Cut - Rich & Tender", "goat-curry-cut",
                "Prime young goat cuts (shoulder, ribs & leg) for slow-cooked curries",
                mutton, "Curry Cut",
                "Sourced from pasture-raised young goats (8–10 months) for melt-in-mouth texture and rich bone-marrow flavor.",
                "Balanced mix of bone-in shoulder, rib cage & leg pieces.",
                "Pasture-raised, ethically sourced, 100% chemical-free.",
                "Keep refrigerated at 0°C – 4°C. Consume within 24 hours.",
                "Pressure cook 4 whistles or slow-simmer 45 mins for velvety gravy.",
                "100% Fresh Goat Meat",
                680, 500, "500 g", "12–15 Pieces", "Serves 4",
                BoneType.BONE_IN, "Curry Cut", SpiceLevel.NONE, 0,
                "569", "499", 45, false, "Tomorrow 6AM - 8AM", true, true, false,
                "4.88", 1890, 65, "189,21.2,11.4,0.0",
                "https://images.unsplash.com/photo-1603048297172-c92544798d5a?auto=format&fit=crop&w=900&q=80",
                "bestsellers,weekend-specials");

        upsertProd("FC-MUT-002", "Pure Goat Mince (Keema)", "pure-goat-keema",
                "Finely ground lean goat meat for keema matar, kababs & parathas",
                mutton, "Boneless & Mince",
                "Double-minced boneless goat leg & shoulder meat with ideal 85/15 lean-to-fat ratio for juicy keema.",
                "Fine, uniform mince with zero cartilage or bone chips.",
                "Freshly ground on order in temperature-controlled rooms.",
                "Store at 0°C – 4°C. Consume within 24 hours.",
                "Brown with whole garam masala, ginger & green peas.",
                "100% Fresh Goat Meat",
                520, 450, "450 g", "Finely Minced", "Serves 3–4",
                BoneType.BONELESS, "Mince / Keema", SpiceLevel.NONE, 0,
                "619", "549", 45, false, "Tomorrow 6AM - 8AM", true, false, false,
                "4.84", 1120, 50, "194,20.8,12.1,0.0",
                "https://images.unsplash.com/photo-1588168333986-5078d3ae3976?auto=format&fit=crop&w=900&q=80",
                "bestsellers");

        upsertProd("FC-MUT-003", "Lamb Ribs & Chops", "lamb-ribs-chops",
                "French-trimmed tender rib chops ideal for pan-searing & roasts",
                mutton, "Premium Cuts",
                "Succulent, marbled rack chops hand-trimmed for smoky grills, masala chops & Mughlai curries.",
                "7–9 frenched bone-in rib chops.",
                "Grass-fed lamb sourced from certified regional farms.",
                "Keep chilled at 0°C – 4°C.",
                "Rub with rosemary, garlic & crushed pepper; sear 3 mins per side.",
                "100% Fresh Lamb Chops",
                580, 450, "450 g", "7–9 Chops", "Serves 3",
                BoneType.BONE_IN, "Ribs & Chops", SpiceLevel.NONE, 0,
                "649", "579", 45, false, "Tomorrow 6AM - 8AM", false, true, true,
                "4.81", 530, 35, "218,19.4,15.3,0.0",
                "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80",
                "weekend-specials");

        upsertProd("FC-MUT-004", "Goat Boneless Cubes", "goat-boneless-cubes",
                "Hand-cut boneless goat chunks for Rogan Josh & pepper fry",
                mutton, "Boneless & Mince",
                "Tender boneless thigh & shoulder cubes trimmed of excess sinew for effortless cooking.",
                "14–18 succulent boneless cubes.",
                "Traceable farm origin, zero artificial tenderizers.",
                "Keep chilled at 0°C – 4°C.",
                "Marinate with raw papaya paste & Kashmiri chilli for 30 mins.",
                "100% Fresh Boneless Goat",
                580, 450, "450 g", "14–18 Pieces", "Serves 3–4",
                BoneType.BONELESS, "Boneless Cubes", SpiceLevel.NONE, 0,
                "669", "599", 45, false, "Tomorrow 6AM - 8AM", false, false, false,
                "4.79", 640, 40, "176,22.0,9.5,0.0",
                "https://images.unsplash.com/photo-1551028150-64b9f398f678?auto=format&fit=crop&w=900&q=80",
                "weekend-specials");

        upsertProd("FC-MUT-005", "Mutton Soup Bones & Paya", "mutton-soup-bones-paya",
                "Marrow-rich goat trotters & knuckle bones for comforting broths",
                mutton, "Liver & More",
                "Singed, scraped & hygienically cleaned goat paya and marrow bones for nourishing winter soups & nihari.",
                "6–8 bone-in soup & trotter cuts.",
                "Cleaned with RO-purified water; zero chemical bleaching.",
                "Keep chilled at 0°C – 4°C.",
                "Slow-simmer with peppercorns, bay leaf & ginger for 60 mins.",
                "100% Fresh Goat Bones & Paya",
                520, 450, "450 g", "6–8 Pieces", "Serves 3",
                BoneType.BONE_IN, "Soup Bones & Paya", SpiceLevel.NONE, 0,
                "349", "299", 45, false, "Tomorrow 6AM - 8AM", false, false, true,
                "4.74", 310, 45, "155,14.2,9.8,0.0",
                "https://images.unsplash.com/photo-1603048297172-c92544798d5a?auto=format&fit=crop&w=900&q=80",
                "liver-more");

        // FISH & SEAFOOD + PRAWNS & CRABS
        Product p11 = upsertProd("FC-SEA-001", "Seer Fish (Surmai) Steaks", "surmai-seer-steaks",
                "Firm, flaky ocean steaks with a single center bone",
                seafood, "Seawater",
                "Day-boat coastal Surmai sliced into thick uniform steaks—zero ammonia or formalin, sweet oceanic flavor.",
                "3–5 center-cut steaks, descaled & gutted.",
                "Sourced directly from coastal landing centers within 24 hours.",
                "Store on ice or at 0°C – 2°C. Cook within 24 hours.",
                "Coat in kokum, turmeric & red chilli paste; tawa fry 4 mins/side.",
                "100% Fresh Seer Fish",
                680, 500, "500 g", "3–5 Steaks", "Serves 3–4",
                BoneType.BONE_IN, "Steaks", SpiceLevel.NONE, 0,
                "699", "599", 30, true, "Delivery in 30 mins", true, true, false,
                "4.87", 1340, 45, "118,21.8,3.2,0.0",
                "https://images.unsplash.com/photo-1534604973900-c43ab4c2e0ab?auto=format&fit=crop&w=900&q=80",
                "bestsellers,weekend-specials");

        upsertProd("FC-SEA-002", "Freshwater Rohu Curry Cut (Bengali Cut)", "rohu-bengali-cut",
                "Cleaned, descaled freshwater Rohu steaks & belly cuts",
                seafood, "Freshwater",
                "Sweet-tasting river Rohu expertly cut into traditional Bengali steaks without head/tail wastage.",
                "6–8 uniform curry pieces (peti & gada mix).",
                "Sourced from clean aquaculture farms, chemical-free.",
                "Keep chilled at 0°C – 2°C.",
                "Rub with mustard oil, turmeric & salt before light frying for Macher Jhol.",
                "100% Fresh Rohu Fish",
                750, 500, "500 g", "6–8 Pieces", "Serves 3–4",
                BoneType.BONE_IN, "Bengali Cut", SpiceLevel.NONE, 0,
                "299", "245", 30, true, "Delivery in 30 mins", true, false, false,
                "4.76", 980, 75, "97,17.2,2.8,0.0",
                "https://images.unsplash.com/photo-1510130387422-82bed34b37e9?auto=format&fit=crop&w=900&q=80",
                "bestsellers,under-249");

        upsertProd("FC-SEA-003", "White Prawns - Cleaned & Deveined", "white-prawns-deveined",
                "Deshelled, deveined, tail-off juicy prawns ready for the pan",
                prawnsCrabs, "Medium Prawns",
                "Zero cleaning hassle—we remove the shell, head & vein so you pay only for pure edible prawn meat.",
                "22–30 medium-large deveined prawns.",
                "Fresh coastal catch, vacuum-chilled immediately.",
                "Store at 0°C – 2°C. Cook within 24 hours.",
                "Flash-sear in garlic butter for 3–4 mins; do not overcook.",
                "100% Fresh White Prawns",
                520, 250, "250 g", "22–30 Prawns", "Serves 2–3",
                BoneType.DEVEINED, "Cleaned & Deveined", SpiceLevel.NONE, 0,
                "379", "319", 30, true, "Delivery in 30 mins", true, true, false,
                "4.91", 2150, 80, "99,20.9,1.1,0.2",
                "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=900&q=80",
                "fish-seafood,bestsellers,weekend-specials");

        upsertProd("FC-SEA-004", "Norwegian Atlantic Salmon Fillet", "atlantic-salmon-fillet",
                "Omega-3 rich skinless boneless salmon fillet for grilling & sushi",
                seafood, "Seawater",
                "Butter-soft, marbled Atlantic Salmon air-flown chilled—never frozen—with vibrant coral color.",
                "1–2 boneless fillet portions.",
                "Cold-water sustainably farmed Atlantic Salmon.",
                "Keep at 0°C – 2°C.",
                "Season with flaky sea salt, lemon zest & dill; sear skin-side down.",
                "100% Atlantic Salmon",
                300, 250, "250 g", "1–2 Fillets", "Serves 2",
                BoneType.BONELESS, "Fillet", SpiceLevel.NONE, 0,
                "949", "799", 60, false, "Same Day Slot", false, false, true,
                "4.93", 410, 25, "208,20.4,13.4,0.0",
                "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=900&q=80",
                "weekend-specials");

        upsertProd("FC-SEA-005", "Basa Fillet - Boneless", "basa-boneless-fillet",
                "Mild, delicate white fish fillets ideal for fish & chips or baked parcels",
                seafood, "Freshwater",
                "Zero-bone, velvety white Basa fillets that pair effortlessly with lemon butter, garlic or tikka masala.",
                "2–3 whole boneless fillets.",
                "Cleanly filleted and chilled; zero added polyphosphates.",
                "Store at 0°C – 2°C.",
                "Pat dry thoroughly before crusting or pan-searing.",
                "100% Fresh Basa Fish",
                560, 450, "450 g", "2–3 Fillets", "Serves 3",
                BoneType.BONELESS, "Boneless Fillet", SpiceLevel.NONE, 0,
                "399", "329", 30, true, "Delivery in 30 mins", false, false, false,
                "4.72", 790, 65, "92,16.5,2.4,0.0",
                "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=80",
                "crispy-snacks-wings");

        upsertProd("FC-SEA-006", "Three-Spot Blue Crab (Cleaned Whole)", "three-spot-blue-crab",
                "Sweet, meaty coastal crabs cleaned & halved for pepper masala",
                prawnsCrabs, "Crabs",
                "Cleaned, shell-on coastal blue crabs prized for sweet meat and rich coastal crab curry.",
                "2–4 cleaned whole/halved crabs.",
                "Day-boat coastal catch chilled without preservatives.",
                "Keep at 0°C – 2°C. Cook same day.",
                "Simmer in roasted coconut, black pepper & curry leaves.",
                "100% Fresh Blue Crab",
                650, 500, "500 g", "2–4 Crabs", "Serves 3",
                BoneType.SHELL_ON, "Cleaned Crabs", SpiceLevel.NONE, 0,
                "499", "429", 45, true, "Delivery in 30 mins", false, true, true,
                "4.80", 390, 35, "97,19.4,1.5,0.0",
                "https://images.unsplash.com/photo-1559737558-2f5a35f4523b?auto=format&fit=crop&w=900&q=80",
                "fish-seafood,weekend-specials");

        // READY TO COOK / KEBABS / MOMOS / WINGS / CURRIES
        Product p16 = upsertProd("FC-RTC-001", "Creamy Afghani Chicken (Pre-Marinated)", "creamy-afghani-chicken",
                "Boneless chicken bathed in cashew, cream, cardamom & white pepper marinade",
                rtc, "Heat & Eat",
                "Chef-crafted restaurant-style Afghani marinade using real cream, roasted cashews & aromatic spices. Zero prep needed.",
                "12–15 tender boneless chicken thigh chunks.",
                "Made with fresh chicken & authentic kitchen spices; zero preservatives.",
                "Store at 0°C – 4°C. Cook straight from chilled pack.",
                "Pan-sear or air-fry at 190°C for 10–12 mins, basting with butter.",
                "Chicken Thigh (78%), Fresh Cream, Cashew Paste, Ginger-Garlic, Cardamom, White Pepper, Salt.",
                450, 450, "450 g", "12–15 Pieces", "Serves 3",
                BoneType.BONELESS, "Pre-Marinated", SpiceLevel.MILD, 10,
                "349", "289", 30, true, "Delivery in 30 mins", true, true, false,
                "4.86", 1680, 90, "185,17.2,11.8,2.9",
                "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=900&q=80",
                "bestsellers,party-starters,weekend-specials");

        upsertProd("FC-RTC-002", "Honey Chilli Garlic Chicken Wings", "honey-chilli-garlic-wings",
                "Juicy glazed wings marinated in wild honey, roasted garlic & bird's eye chilli",
                wingsPatty, "Wings",
                "Sweet, smoky & fiery party wings that caramelize in minutes on a skillet, oven or air-fryer.",
                "8–10 meaty wingettes & drumettes.",
                "Fresh chicken wings coated in small-batch glaze.",
                "Keep chilled at 0°C – 4°C.",
                "Air-fry at 185°C for 12 mins, flipping halfway, and garnish with sesame.",
                "Chicken Wings (80%), Wild Honey, Roasted Garlic, Soy, Red Chilli, Sesame Oil.",
                400, 400, "400 g", "8–10 Pieces", "Serves 2–3",
                BoneType.BONE_IN, "Marinated Wings", SpiceLevel.MEDIUM, 12,
                "299", "239", 30, true, "Delivery in 30 mins", true, true, false,
                "4.80", 1120, 85, "210,16.4,12.5,8.2",
                "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=900&q=80",
                "ready-to-cook,crispy-snacks-wings,party-starters,under-249");

        upsertProd("FC-RTC-003", "Crispy Chicken Tenders (Herb Crumb)", "crispy-chicken-tenders",
                "Golden panko-crusted chicken breast strips ready in 6 minutes",
                crispySnacks, "Chicken",
                "Juicy chicken tenderloins coated in seasoned Japanese panko & Italian herbs for unbeatable crunch.",
                "6–8 crunchy tender strips.",
                "Zero artificial flavorings or palm oil.",
                "Keep refrigerated at 0°C – 4°C.",
                "Pan-fry or air-fry 6–8 mins until golden crisp.",
                "Chicken Breast (72%), Panko Breadcrumbs, Garlic Powder, Oregano, Black Pepper.",
                350, 350, "350 g", "6–8 Strips", "Serves 2–3",
                BoneType.BONELESS, "Breaded Tenders", SpiceLevel.MILD, 8,
                "289", "235", 30, true, "Delivery in 30 mins", false, true, false,
                "4.77", 650, 75, "224,18.1,9.4,16.5",
                "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=900&q=80",
                "ready-to-cook,under-249");

        upsertProd("FC-RTC-004", "Old Delhi Butter Chicken Mix", "old-delhi-butter-chicken",
                "Char-grilled style marinated chicken + rich makhani gravy base",
                curriesMasalas, "Curries",
                "Everything you need for restaurant-grade Butter Chicken at home in under 15 minutes.",
                "Boneless tandoori-marinated chicken + simmer sauce pouch.",
                "Crafted with ripe tomatoes, Kashmiri chilli & real butter.",
                "Keep chilled at 0°C – 4°C.",
                "Sear chicken 6 mins, add makhani pouch & simmer 5 mins with cream.",
                "Boneless Chicken, Tomato Puree, Butter, Cashews, Kasuri Methi, Spices.",
                500, 500, "500 g", "12–14 Pieces + Gravy", "Serves 3",
                BoneType.BONELESS, "Meal Kit", SpiceLevel.MILD, 12,
                "379", "319", 30, true, "Delivery in 30 mins", true, false, true,
                "4.89", 890, 60, "198,16.8,12.2,5.4",
                "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=80",
                "ready-to-cook,bestsellers");

        upsertProd("FC-RTC-005", "Classic Chicken & Cheese Momos", "classic-chicken-cheese-momos",
                "Thin-wrapped steamed/pan-fry momos stuffed with juicy minced chicken & cheddar",
                momos, "Chicken Momos",
                "Hand-pleated Himalayan momos stuffed with fresh antibiotic-free chicken mince, spring onion & melted cheese.",
                "10 plump momos + spicy red chilli garlic dip.",
                "Zero preservatives; freshly steamed & chilled.",
                "Store chilled at 0°C – 4°C.",
                "Steam for 6 mins or pan-sear with 1 tsp oil until crisp bottom.",
                "Chicken Mince, Refined Wheat Flour, Cheddar Cheese, Ginger, Scallions, Dip.",
                250, 250, "250 g", "10 Momos + Dip", "Serves 2",
                BoneType.BONELESS, "Steamed Momos", SpiceLevel.MILD, 6,
                "229", "189", 30, true, "Delivery in 30 mins", true, true, true,
                "4.86", 1320, 110, "192,13.5,7.2,18.4",
                "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=900&q=80",
                "ready-to-cook,party-starters,under-249");

        upsertProd("FC-RTC-006", "Herb-Seasoned Chicken Burger Patties", "chicken-burger-patties",
                "Juicy minced chicken patties spiced with garlic, pepper & rosemary",
                wingsPatty, "Burger Patty",
                "Thick, tender grill-ready chicken patties that stay moist in burgers or wraps.",
                "4 uniform burger patties.",
                "100% real chicken mince; zero fillers.",
                "Store at 0°C – 4°C.",
                "Pan-sear 4 mins per side and top with cheddar slice.",
                "Chicken Mince (82%), Breadcrumbs, Garlic, Black Pepper, Rosemary.",
                280, 280, "280 g", "4 Patties", "Serves 2–4",
                BoneType.BONELESS, "Burger Patty", SpiceLevel.MILD, 8,
                "249", "199", 30, true, "Delivery in 30 mins", false, false, true,
                "4.75", 480, 80, "198,17.9,9.6,8.4",
                "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=80",
                "ready-to-cook,under-249");

        // KEBAB & STARTERS
        upsertProd("FC-KEB-001", "Purani Dilli Mutton Seekh Kebab", "purani-dilli-mutton-seekh",
                "Juicy charcoal-spiced goat mince skewers ready in 8 minutes",
                kebabs, "Kebab & starters",
                "Hand-skewered goat keema infused with roasted cumin, coriander, green chilli & fresh mint.",
                "4–5 succulent seekh skewers.",
                "100% pure goat meat, zero soy fillers.",
                "Keep chilled at 0°C – 4°C.",
                "Pan-sear on cast iron with a brush of ghee for 8 minutes.",
                "Goat Mince (84%), Onion, Fresh Mint, Green Chilli, Cumin, Coriander, Ghee.",
                280, 280, "280 g", "4–5 Skewers", "Serves 2–3",
                BoneType.BONELESS, "Seekh Kebab", SpiceLevel.MEDIUM, 8,
                "399", "349", 30, true, "Delivery in 30 mins", true, true, false,
                "4.85", 1040, 55, "232,19.1,16.0,2.8",
                "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80",
                "ready-to-cook,biryani-kebab,party-starters,bestsellers");

        upsertProd("FC-KEB-002", "Angara Murgh Tikka", "angara-murgh-tikka",
                "Fiery red-chilli & smoked paprika boneless chicken tikka chunks",
                kebabs, "Tandoor",
                "Bold, smoky North Indian tikka crafted from juicy chicken thigh pieces in hung-curd & Guntur chilli marinade.",
                "10–12 marinated boneless tikka chunks.",
                "Zero synthetic food coloring—vibrant hue from Kashmiri chillies.",
                "Store at 0°C – 4°C.",
                "Skewer or pan-grill for 8–10 mins; finish with chaat masala & lime.",
                "Chicken Thigh (80%), Hung Curd, Kashmiri Chilli, Ginger-Garlic, Mustard Oil.",
                300, 300, "300 g", "10–12 Pieces", "Serves 2–3",
                BoneType.BONELESS, "Tikka Cut", SpiceLevel.SPICY, 9,
                "299", "245", 30, true, "Delivery in 30 mins", true, true, false,
                "4.83", 1290, 80, "178,19.5,9.8,3.1",
                "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=900&q=80",
                "ready-to-cook,party-starters,biryani-kebab,under-249");

        upsertProd("FC-KEB-003", "Lucknowi Mutton Galouti Kebab", "lucknowi-mutton-galouti",
                "Melt-in-mouth royal minced patties fragrant with saffron & rosewater",
                kebabs, "Kebab & starters",
                "Finely pounded goat mince seasoned with 16 secret Awadhi spices, saffron & kewra.",
                "6 delicate kebab patties.",
                "Crafted in small batches by master chefs.",
                "Keep chilled at 0°C – 4°C.",
                "Shallow fry gently on low flame in 1 tbsp ghee for 3 mins per side.",
                "Goat Meat, Roasted Gram Flour, Saffron, Rosewater, Cardamom, Clove, Ghee.",
                240, 240, "240 g", "6 Patties", "Serves 2–3",
                BoneType.BONELESS, "Galouti Patties", SpiceLevel.MILD, 6,
                "429", "369", 30, true, "Delivery in 30 mins", false, true, true,
                "4.90", 670, 45, "245,18.2,17.4,4.0",
                "https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=900&q=80",
                "biryani-kebab,weekend-specials");

        // MEAT MASALAS
        upsertProd("FC-MAS-001", "Asli Garam Chicken Masala Mix", "asli-garam-chicken-masala",
                "Whole-roasted regional spice blend crafted for homestyle chicken curry",
                meatMasala, "Chicken",
                "Slow-roasted coriander, Kashmiri chilli, cardamom, mace & stone flower ground cold to preserve essential oils.",
                "Single-use & multi-use 100g aroma-lock pouch.",
                "100% pure whole spices, zero fillers or artificial colors.",
                "Store in a cool, dry place.",
                "Add 2 tbsp while sauteing onions & tomatoes for 500g chicken.",
                "Coriander, Kashmiri Chilli, Cumin, Black Pepper, Green Cardamom, Mace, Clove.",
                100, 100, "100 g", "1 Pouch (4 Curries)", "Serves 1–2",
                BoneType.NA, "Spice Blend", SpiceLevel.MEDIUM, 0,
                "119", "99", 30, true, "Delivery in 30 mins", false, false, true,
                "4.82", 520, 150, "340,11.2,14.5,41.0",
                "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=900&q=80",
                "curries-masalas,under-249");

        // SPREADS
        upsertProd("FC-SPR-001", "Chunky Herbed Tomato Chicken Spread", "herbed-tomato-chicken-spread",
                "Creamy sandwich spread packed with real roasted chicken chunks",
                spreads, "Chicken",
                "Spread it thick on toasted sourdough, wraps or crackers—loaded with 40% real roasted chicken & sun-ripened tomato herbs.",
                "Ready-to-eat chilled jar.",
                "Zero artificial preservatives, zero trans fats.",
                "Always refrigerate at 0°C – 4°C. Consume within 7 days of opening.",
                "Pair with crisp lettuce & toasted brioche for a 2-minute club sandwich.",
                "Roasted Chicken Chunks (40%), Creamy Emulsion, Sun-dried Tomato, Basil, Garlic.",
                200, 200, "200 g", "1 Jar (8 Servings)", "Serves 4–6",
                BoneType.NA, "Ready Spread", SpiceLevel.MILD, 0,
                "219", "185", 30, true, "Delivery in 30 mins", true, false, false,
                "4.79", 1540, 120, "258,11.4,21.2,5.6",
                "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=80",
                "bestsellers,under-249");

        upsertProd("FC-SPR-002", "Chunky Shawarma Chicken Spread", "shawarma-chicken-spread",
                "Middle-Eastern spiced roasted chicken spread with garlic toum notes",
                spreads, "Breakfast Specials",
                "Bold garlic, cumin & paprika notes blended with tender shredded chicken for instant wraps & rolls.",
                "Ready-to-eat glass jar.",
                "Made fresh in small batches; zero preservatives.",
                "Keep refrigerated at 0°C – 4°C.",
                "Warm a pita pocket, slather generously, add pickled onions & cucumbers.",
                "Roasted Chicken (42%), Garlic Aioli, Cumin, Sumac, Lemon Juice, Paprika.",
                200, 200, "200 g", "1 Jar (8 Servings)", "Serves 4–6",
                BoneType.NA, "Ready Spread", SpiceLevel.MEDIUM, 0,
                "229", "195", 30, true, "Delivery in 30 mins", false, true, true,
                "4.84", 820, 95, "264,11.8,22.0,4.8",
                "https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=900&q=80",
                "under-249");

        // EGGS
        upsertProd("FC-EGG-001", "Classic White Eggs (Pack of 12)", "classic-white-eggs-12",
                "Farm-fresh, UV-sanitized white eggs with thick golden yolks",
                eggs, "Classic Eggs",
                "Laid by healthy grain-fed hens, triple-checked for cracks and UV-sanitized for kitchen hygiene.",
                "12 whole medium-large white shell eggs in shock-proof tray.",
                "Antibiotic-free feed; zero synthetic yolk colorants.",
                "Keep refrigerated for extended freshness.",
                "Simmer 6.5 mins for jammy soft-boiled ramen eggs.",
                "100% Fresh Hen Eggs",
                680, 660, "12 Eggs", "12 Eggs", "Serves 4–6",
                BoneType.WHOLE, "Whole Eggs", SpiceLevel.NONE, 0,
                "129", "109", 30, true, "Delivery in 30 mins", true, false, false,
                "4.82", 2950, 200, "143,12.6,9.5,0.7",
                "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=900&q=80",
                "bestsellers,under-249");

        upsertProd("FC-EGG-002", "Free-Range Brown Eggs (Pack of 6)", "free-range-brown-eggs-6",
                "Rich, nutrient-dense brown eggs from pasture-roaming hens",
                eggs, "Speciality Eggs",
                "Stronger shells and deep orange yolks packed with Vitamin D & Omega-3.",
                "6 large brown-shell eggs.",
                "Cage-free ethical poultry farms.",
                "Store in cool dry place or refrigerator.",
                "Ideal for poached eggs, omelettes & artisan baking.",
                "100% Free-Range Brown Eggs",
                360, 340, "6 Eggs", "6 Eggs", "Serves 2–3",
                BoneType.WHOLE, "Whole Eggs", SpiceLevel.NONE, 0,
                "119", "99", 30, true, "Delivery in 30 mins", false, true, false,
                "4.88", 1180, 140, "147,13.0,9.8,0.6",
                "https://images.unsplash.com/photo-1518569656558-1f25e69d93d7?auto=format&fit=crop&w=900&q=80",
                "under-249");

        upsertProd("FC-EGG-003", "Country / Desi Eggs (Pack of 6)", "country-desi-eggs-6",
                "Traditional free-foraging country hen eggs rich in micronutrients",
                eggs, "Speciality Eggs",
                "Authentic farmstead country eggs known for creamy yolks and robust flavor.",
                "6 whole country eggs.",
                "Sourced from small-scale rural poultry collectives.",
                "Store refrigerated.",
                "Whisk into masala omelette with shallots and green chillies.",
                "100% Country Hen Eggs",
                320, 300, "6 Eggs", "6 Eggs", "Serves 2–3",
                BoneType.WHOLE, "Whole Eggs", SpiceLevel.NONE, 0,
                "149", "129", 30, true, "Delivery in 30 mins", false, false, true,
                "4.79", 490, 80, "151,13.2,10.1,0.7",
                "https://images.unsplash.com/photo-1569288052389-dac9b01c9c05?auto=format&fit=crop&w=900&q=80",
                "under-249");

        // COLD CUTS
        upsertProd("FC-CLD-001", "Classic Chicken Breakfast Sausages", "classic-chicken-sausages",
                "Smoked, juicy ready-to-heat breakfast sausages with mild herbs",
                coldCuts, "Sausages",
                "Tender emulsion sausages gently smoked over beechwood—zero artificial fillers or MSG.",
                "8–10 plump sausages.",
                "Hygienically cured & vacuum-sealed.",
                "Store at 0°C – 4°C.",
                "Pan-fry in 1 tsp butter for 3–4 mins until lightly blistered.",
                "Chicken Meat (76%), Spices, Garlic, Salt, Natural Smoke Flavor.",
                250, 250, "250 g", "8–10 Sausages", "Serves 3",
                BoneType.BONELESS, "Deli Sausages", SpiceLevel.MILD, 4,
                "239", "199", 30, true, "Delivery in 30 mins", true, false, false,
                "4.76", 740, 90, "215,15.4,15.8,2.9",
                "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=900&q=80",
                "under-249");

        upsertProd("FC-CLD-002", "Peppery Chicken Salami Slices", "peppery-chicken-salami",
                "Delicately cured, thin-sliced salami studded with cracked black pepper",
                coldCuts, "Salamis",
                "Ready-to-eat deli slices perfect for charcuterie boards, subs, pizzas & morning toast.",
                "16–20 thin deli slices.",
                "Zero nitrates added; cold-chain packed.",
                "Keep chilled at 0°C – 4°C.",
                "Layer straight onto artisan sandwiches with cheddar & mustard.",
                "Chicken Breast & Thigh, Cracked Black Pepper, Garlic, Sea Salt.",
                200, 200, "200 g", "16–20 Slices", "Serves 3–4",
                BoneType.BONELESS, "Deli Slices", SpiceLevel.MILD, 0,
                "249", "209", 30, true, "Delivery in 30 mins", false, true, false,
                "4.81", 560, 80, "192,18.4,12.1,2.2",
                "https://images.unsplash.com/photo-1625944525533-473f1a3d54e7?auto=format&fit=crop&w=900&q=80",
                "under-249");

        // BIRYANI & COMBOS
        upsertProd("FC-BIR-001", "Royal Chicken Biryani Cut", "royal-chicken-biryani-cut",
                "Large succulent leg & thigh cuts designed for aromatic Dum Biryani",
                biryaniKebab, "Combos",
                "Hand-picked larger bone-in chicken pieces that stay moist and soak up saffron & whole spices during dum cooking.",
                "8–10 generous biryani cuts (thigh, drumstick & breast).",
                "Antibiotic-free farm fresh poultry.",
                "Keep chilled at 0°C – 4°C.",
                "Marinate overnight in fried onions, mint, curd & shahi jeera.",
                "100% Fresh Chicken",
                640, 500, "500 g", "8–10 Large Pieces", "Serves 4",
                BoneType.BONE_IN, "Biryani Cut", SpiceLevel.NONE, 0,
                "219", "189", 30, true, "Delivery in 30 mins", true, true, false,
                "4.87", 1420, 95, "148,20.5,7.2,0.0",
                "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=80",
                "chicken,bestsellers,under-249");

        upsertProd("FC-BIR-002", "Weekend Kebab & Curry Party Combo", "weekend-party-combo",
                "Chicken Curry Cut (500g) + Boneless Breast (450g) + Angara Tikka (300g)",
                combos, "Party Combos",
                "Our bestselling weekend feast bundle combining everyday curry cuts, lean fillets & ready-to-grill starters at 22% combo savings.",
                "3 individually sealed chilled packs (1.25 kg total net weight).",
                "150+ quality checks; cold-chain delivered.",
                "Store all 3 packs at 0°C – 4°C.",
                "Grill Angara Tikka as a starter while the main curry simmers.",
                "Fresh Chicken Curry Cut, Chicken Breast, Marinated Chicken Tikka.",
                1500, 1250, "1.25 kg", "24–30 Pieces", "Serves 6–8",
                BoneType.BONE_IN, "Value Combo", SpiceLevel.MILD, 10,
                "777", "599", 30, true, "Delivery in 30 mins", true, true, false,
                "4.92", 910, 50, "144,21.4,5.9,1.0",
                "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80",
                "weekend-specials,party-starters,bestsellers");

        // PLANT BASED
        upsertProd("FC-PLT-001", "UnCrave Plant-Based Chick~n Seekh Kebab", "uncrave-plant-seekh-kebab",
                "Smoky, juicy 100% plant-protein seekh kebabs with zero meat",
                plantBased, "Plant Kebabs",
                "Crafted from soy & pea protein with authentic charcoal spice notes—indistinguishable bite and juiciness for meatless days.",
                "4 plant-based seekh kebabs.",
                "100% Vegetarian, High Protein (16g/100g), Zero Cholesterol.",
                "Keep chilled at 0°C – 4°C.",
                "Pan-grill with 1 tsp oil for 6 minutes until lightly charred.",
                "Textured Soy & Pea Protein, Onion, Mint, Coriander, Cumin, Vegetable Oil.",
                240, 240, "240 g", "4 Skewers", "Serves 2",
                BoneType.NA, "Plant Seekh", SpiceLevel.MEDIUM, 6,
                "249", "199", 30, true, "Delivery in 30 mins", false, true, false,
                "4.68", 380, 70, "172,16.4,7.5,9.2",
                "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80",
                "under-249");

        upsertProd("FC-PLT-002", "UnCrave Plant-Based Mutton Burger Patties", "uncrave-plant-burger-patties",
                "Thick, savory plant-protein burger patties with smoky grill aroma",
                plantBased, "Plant Patties",
                "Juicy sizzle on the pan with classic spiced kebab-style richness—100% plant-based.",
                "2 thick burger patties.",
                "Zero trans fat, high protein, preservative-free.",
                "Keep refrigerated at 0°C – 4°C.",
                "Sear 3 mins per side on hot skillet; top with cheese & caramelized onions.",
                "Pea Protein, Coconut Oil, Beetroot Extract, Black Pepper, Smoked Paprika.",
                220, 220, "220 g", "2 Patties", "Serves 2",
                BoneType.NA, "Plant Patties", SpiceLevel.MILD, 6,
                "239", "189", 30, true, "Delivery in 30 mins", false, false, true,
                "4.71", 290, 65, "196,15.8,9.8,10.5",
                "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=80",
                "under-249");

        seedSampleReviews(Map.of("p1", p1, "p7", p7, "p11", p11, "p16", p16));
    }

    private void seedSampleReviews(Map<String, Product> map) {
        if (reviewRepository.count() > 0) return;
        reviewRepository.saveAll(List.of(
                review(map.get("p1"), "Rohan Mehta", 5, "Super clean cut & zero smell",
                        "Delivered chilled in 26 minutes. Pieces were uniform and cooked super tender in homestyle curry."),
                review(map.get("p1"), "Priya Nair", 5, "Always consistent quality",
                        "Love that you only pay for the cleaned net weight—no wasted skin or messy trimming."),
                review(map.get("p7"), "Vikram Reddy", 5, "Melt-in-mouth goat curry",
                        "Very fresh young goat cuts with great marrow bones. Made Sunday dum biryani and everyone loved it."),
                review(map.get("p11"), "Ananya Iyer", 5, "Coastal fresh Surmai",
                        "Firm steaks with zero fishy odor. Tawa fry turned out just like Goa."),
                review(map.get("p16"), "Kabir Khanna", 5, "10-minute dinner lifesaver",
                        "Creamy Afghani marinade is balanced and super rich—cooked in air-fryer in 11 mins.")
        ));
    }

    private ProductReview review(Product p, String author, int rating, String title, String comment) {
        ProductReview r = new ProductReview();
        r.setProduct(p);
        r.setAuthorName(author);
        r.setRating(rating);
        r.setTitle(title);
        r.setComment(comment);
        r.setVerifiedPurchase(true);
        return r;
    }

    private Category upsertCat(String name, String slug, String tagline, String desc, String img, String icon, String badge, String subcatsCsv, int order) {
        Category c = categoryRepository.findBySlug(slug).orElseGet(Category::new);
        c.setName(name);
        c.setSlug(slug);
        c.setTagline(tagline);
        c.setDescription(desc);
        c.setImageUrl(img);
        c.setIconName(icon);
        c.setBadgeText(badge);
        c.setSubcategoriesCsv(subcatsCsv);
        c.setDisplayOrder(order);
        c.setActive(true);
        return categoryRepository.save(c);
    }

    private Product upsertProd(
            String sku, String name, String slug, String subtitle, Category cat, String subcat,
            String desc, String cutDesc, String sourcing, String storage, String cooking, String ingredients,
            int grossG, int netG, String weightLabel, String pieces, String serves,
            BoneType boneType, String cutType, SpiceLevel spiceLevel, int prepMins,
            String mrpStr, String sellStr, int etaMins, boolean express, String deliverySlotLabel,
            boolean bestSeller, boolean trending, boolean newArrival,
            String ratingStr, int reviewCount, int stock, String nutritionCsv, String imageUrl,
            String collectionTags) {

        Product p = productRepository.findBySku(sku).orElseGet(Product::new);
        BigDecimal mrp = new BigDecimal(mrpStr);
        BigDecimal sell = new BigDecimal(sellStr);
        int discount = mrp.compareTo(sell) > 0
                ? mrp.subtract(sell).multiply(BigDecimal.valueOf(100))
                        .divide(mrp, 0, java.math.RoundingMode.HALF_UP).intValue()
                : 0;

        String[] nut = nutritionCsv.split(",");
        p.setSku(sku);
        p.setName(name);
        p.setSlug(slug);
        p.setSubtitle(subtitle);
        p.setCategory(cat);
        p.setSubcategory(subcat);
        p.setDescription(desc);
        p.setCutDescription(cutDesc);
        p.setSourcingInfo(sourcing);
        p.setStorageInstructions(storage);
        p.setCookingTips(cooking);
        p.setIngredients(ingredients);
        p.setGrossWeightGrams(grossG);
        p.setNetWeightGrams(netG);
        p.setWeightLabel(weightLabel);
        p.setPiecesCount(pieces);
        p.setServesCount(serves);
        p.setBoneType(boneType);
        p.setCutType(cutType);
        p.setSpiceLevel(spiceLevel);
        p.setPrepTimeMinutes(prepMins);
        p.setMrp(mrp);
        p.setSellingPrice(sell);
        p.setDiscountPercent(discount);
        p.setDeliveryEtaMinutes(etaMins);
        p.setExpressDelivery(express);
        p.setDeliverySlotLabel(deliverySlotLabel);
        p.setBestSeller(bestSeller);
        p.setTrending(trending);
        p.setNewArrival(newArrival);
        p.setHalalCertified(!"plant-based".equals(cat.getSlug()));
        p.setColdChainVerified(true);
        if (p.getId() == null) {
            p.setRating(new BigDecimal(ratingStr));
            p.setReviewCount(reviewCount);
            p.setStockQuantity(stock);
        }
        p.setActive(true);
        p.setCaloriesPer100g(Integer.parseInt(nut[0]));
        p.setProteinGrams(new BigDecimal(nut[1]));
        p.setFatGrams(new BigDecimal(nut[2]));
        p.setCarbsGrams(new BigDecimal(nut[3]));
        p.setImageUrl(imageUrl);
        p.setGalleryImagesJson("[\"" + imageUrl + "\"]");
        p.setCollectionTags(collectionTags);
        p.setFssaiLicense("10019043002895");
        p.setMarketedBy("FreshCuts Gourmet Pvt Ltd., Maruti Infotech Center, Domlur, Bengaluru - 560071");
        p.setWhatYouGetPoints("Raised in bio-security zones|Age & weight calibrated|Antibiotic residue free|Artisanal cuts|Hygienically vacuum-packed|Net weight of prepped meat only|Temperature controlled 0-4°C");
        p.setWhatIsExcluded("Meat on growth promoters|Mix of offal organs|Artificial preservatives or added water");
        return productRepository.save(p);
    }
}
