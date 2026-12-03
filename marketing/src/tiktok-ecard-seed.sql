DO $$
DECLARE u uuid; e uuid; i uuid;
BEGIN
  SELECT id INTO u FROM users WHERE email='owner@example.com';
  DELETE FROM events WHERE user_id=u AND host_names IN ('Priya & Karthik','Rajendran','Baby Aadhya','The Kumar Family');

  -- 1. Thanjavur wedding (Muhurtham)
  INSERT INTO events(id,user_id,host_names,event_type) VALUES (gen_random_uuid(),u,'Priya & Karthik','wedding') RETURNING id INTO e;
  INSERT INTO invitations(id,event_id,slug,ceremony_type,template_id,status,date,start_time,end_time,venue_name,address,map_link,description,published_at,updated_at)
  VALUES (gen_random_uuid(),e,'tt-priya-karthik','muhurtham','thanjavur-01','published','2027-02-14','9:30 AM','12:30 PM','Sri Murugan Hall','Jalan Meru, 41050 Klang, Selangor','https://maps.google.com/?q=Klang','With the blessings of our elders, we invite you and your family to our Muhurtham.',now(),now()) RETURNING id INTO i;
  INSERT INTO invitation_settings(invitation_id,auto_scroll,opening_style,countdown_enabled,gallery_enabled,rsvp_enabled,ask_meal_preference,contact_name,contact_phone) VALUES (i,true,'doors',true,false,true,true,'Karthik','+60 12-345 6789');
  INSERT INTO invitation_schedule_items(id,invitation_id,time,title,description,sort_order) VALUES
   (gen_random_uuid(),i,'9:30 AM','Muhurtham','The sacred tying of the thaali',0),
   (gen_random_uuid(),i,'12:00 PM','Wedding lunch','Traditional feast on banana leaf',1),
   (gen_random_uuid(),i,'7:30 PM','Reception','Dinner and celebration',2);

  -- 2. Kanchi Rani 60th birthday
  INSERT INTO events(id,user_id,host_names,event_type) VALUES (gen_random_uuid(),u,'Rajendran','sixtieth_birthday') RETURNING id INTO e;
  INSERT INTO invitations(id,event_id,slug,template_id,status,date,start_time,venue_name,address,map_link,description,published_at,updated_at)
  VALUES (gen_random_uuid(),e,'tt-rajendran-60','kanchi-rani-01','published','2027-03-07','10:00 AM','Seri Pacific Hotel','Jalan Putra, 50350 Kuala Lumpur','https://maps.google.com/?q=Seri+Pacific+Hotel','Sixty years of love, blessings and family. Join us for the Sashtiabdapoorthi.',now(),now()) RETURNING id INTO i;
  INSERT INTO invitation_settings(invitation_id,auto_scroll,opening_style,countdown_enabled,gallery_enabled,rsvp_enabled) VALUES (i,true,'envelope',true,false,true);
  INSERT INTO invitation_schedule_items(id,invitation_id,time,title,sort_order) VALUES (gen_random_uuid(),i,'10:00 AM','Pooja and blessings',0),(gen_random_uuid(),i,'12:30 PM','Family lunch',1);

  -- 3. Kanchi Mayil naming ceremony
  INSERT INTO events(id,user_id,host_names,event_type) VALUES (gen_random_uuid(),u,'Baby Aadhya','naming_ceremony') RETURNING id INTO e;
  INSERT INTO invitations(id,event_id,slug,template_id,status,date,start_time,venue_name,address,map_link,description,published_at,updated_at)
  VALUES (gen_random_uuid(),e,'tt-baby-aadhya','kanchi-mayil-01','published','2027-01-24','11:00 AM','Our home','Taman Tun Dr Ismail, 60000 Kuala Lumpur','https://maps.google.com/?q=TTDI','Kavitha and Arun warmly invite you to the naming ceremony of their daughter.',now(),now()) RETURNING id INTO i;
  INSERT INTO invitation_settings(invitation_id,auto_scroll,opening_style,countdown_enabled,gallery_enabled,rsvp_enabled) VALUES (i,true,'veil',true,false,true);

  -- 4. Griha Pravesham housewarming
  INSERT INTO events(id,user_id,host_names,event_type) VALUES (gen_random_uuid(),u,'The Kumar Family','housewarming') RETURNING id INTO e;
  INSERT INTO invitations(id,event_id,slug,template_id,status,date,start_time,venue_name,address,map_link,description,published_at,updated_at)
  VALUES (gen_random_uuid(),e,'tt-kumar-home','griha-pravesham-01','published','2027-02-28','7:00 AM','Our new home','Setia Alam, 40170 Shah Alam, Selangor','https://maps.google.com/?q=Setia+Alam','Bless our new home with your presence at our Griha Pravesham.',now(),now()) RETURNING id INTO i;
  INSERT INTO invitation_settings(invitation_id,auto_scroll,opening_style,countdown_enabled,gallery_enabled,rsvp_enabled) VALUES (i,true,'doors',true,false,true);
  INSERT INTO invitation_schedule_items(id,invitation_id,time,title,sort_order) VALUES (gen_random_uuid(),i,'7:00 AM','Ganapathi Homam',0),(gen_random_uuid(),i,'9:00 AM','Breakfast',1);
END $$;
