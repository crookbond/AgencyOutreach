// Neural Ads — Agency Scraper + Cyndx Importer
// Cyndx data (101 visible rows, hidden rows excluded) is pre-embedded.
// SQLite (sql.js) persists everything to localStorage.

import { useState, useEffect, useRef } from "react";
import { pushContactsToOutreach } from "../lib/outreachDb.js";

// ── Cyndx pre-loaded data (101 visible rows, hidden rows excluded) ──────────
const CYNDX_DATA = [{"name":"Fastwell","website":"https://fastwell.com","domain":"fastwell.com","location":"","size":"1–10","description":"Health and wellness product company.","contact_name":"Kristina Marinescu","contact_email":"kristina@fastwell.com","contact_title":"Partner","linkedin":"https://www.linkedin.com/company/fastwell","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Dial-Up Media","website":"https://www.dial-up.media","domain":"dial-up.media","location":"Ladera Ranch, California","size":"11–50","description":"Brand engagement and media strategies centered around connected-TV environments.","contact_name":"Jared Lake","contact_email":"jared@dial-up.media","contact_title":"CEO & Co-Founder","linkedin":"https://www.linkedin.com/company/dialupmedia","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Recrue Media","website":"http://www.recruemedia.com","domain":"recruemedia.com","location":"North Kingstown, Rhode Island","size":"11–50","description":"Full-service digital advertising agency specializing in programmatic advertising and publisher monetization.","contact_name":"Steven Bogue","contact_email":"sbogue@recruemedia.com","contact_title":"Founder","linkedin":"https://www.linkedin.com/company/recrue-media-llc","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Awlogy","website":"http://www.awlogy.com","domain":"awlogy.com","location":"San Diego, California","size":"1–10","description":"Programmatic advertising company providing cross-channel media buying and ad intelligence solutions.","contact_name":"Chad Recchia","contact_email":"chad@awlogy.com","contact_title":"CMO","linkedin":"https://www.linkedin.com/company/6428552/admin/","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Sootix","website":"https://sootix.tv","domain":"sootix.tv","location":"Connecticut","size":"1–10","description":"Video monetization and advertising platform for content owners and connected TV app developers.","contact_name":"Hernán Cassullo","contact_email":"hernán@sootix.tv","contact_title":"Creative Director","linkedin":"https://www.linkedin.com/company/sootix-tv","email_status":"Not Verified","revenue":"1 - 10 Million"},{"name":"Centriply","website":"https://www.centriply.com","domain":"centriply.com","location":"New York","size":"11–50","description":"Media representation company specializing in advanced TV advertising including CTV and addressable.","contact_name":"Justin Keck","contact_email":"justin.keck@cablescope.com","contact_title":"Group VP","linkedin":"https://www.linkedin.com/company/centriply/","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Cloudburst Media","website":"http://cloudburstmedia.com","domain":"cloudburstmedia.com","location":"New York, New York","size":"1–10","description":"Programmatic media company specializing in media buying, campaign management, and creative services.","contact_name":"Jen Holden","contact_email":"jholden@cloudburstmedia.com","contact_title":"Account Director","linkedin":"https://www.linkedin.com/company/cloudburst-media","email_status":"Not Verified","revenue":"1 - 10 Million"},{"name":"tenx","website":"https://tenx.lat","domain":"tenx.lat","location":"Houston, Texas","size":"11–50","description":"Programmatic advertising agency specializing in CTV, video, and display for Latin American brands.","contact_name":"Natalia Quintero","contact_email":"nquintero@tenx.lat","contact_title":"Co-Founder & Director","linkedin":"https://www.linkedin.com/company/tenx-latam","email_status":"Not Verified","revenue":"1 - 10 Million"},{"name":"Tetra TV","website":"http://www.tetra.tv","domain":"tetra.tv","location":"Los Angeles, California","size":"1–10","description":"Independent advertising agency and consultancy specializing in connected TV (CTV) advertising.","contact_name":"Jim Lombard","contact_email":"jim@tetra.tv","contact_title":"CEO","linkedin":"https://www.linkedin.com/company/tetratv","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"PrograMetrix","website":"http://programetrix.com","domain":"programetrix.com","location":"Seattle, Washington State","size":"11–50","description":"Programmatic advertising agency specializing in programmatic media strategy and campaign management.","contact_name":"Phil Parrish","contact_email":"phil@programetrix.com","contact_title":"President & Co-founder","linkedin":"https://www.linkedin.com/company/programetrix","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"RTBiQ","website":"http://www.rtbiq.com","domain":"rtbiq.com","location":"San Francisco, California","size":"1–10","description":"Technology-driven advertising company specializing in programmatic and CTV advertising solutions.","contact_name":"Richard Lowden","contact_email":"richard.lowden@rtbiq.com","contact_title":"Founder / CEO","linkedin":"https://www.linkedin.com/company/rtbiq","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Optimatic","website":"https://optimatic.io","domain":"optimatic.io","location":"","size":"1–10","description":"White glove programmatic media campaigns specializing in custom curated audiences and Connected TV.","contact_name":"Jonathan Warner","contact_email":"jonathan@optimatic.io","contact_title":"Owner","linkedin":"https://www.linkedin.com/company/optimaticagency","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"CTV Media","website":"http://www.ctvmedia.com","domain":"ctvmedia.com","location":"Powell, Ohio","size":"51–100","description":"Specialized advertising partner focusing on OTT, CTV, and traditional TV advertising.","contact_name":"Christine Locke","contact_email":"clocke@ctvmedia.com","contact_title":"CEO","linkedin":"https://www.linkedin.com/company/113208","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"HyperBrainz","website":"https://www.hyperbrainz.com","domain":"hyperbrainz.com","location":"","size":"1–10","description":"Advertising solutions including ad exchange, integrated marketing, and video monetization.","contact_name":"Sudhir Pothula","contact_email":"sudhir@hyperbrainz.com","contact_title":"CEO","linkedin":"https://www.linkedin.com/company/hyperbrainzmedia/","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Float Media House","website":"https://floatmediahouse.com","domain":"floatmediahouse.com","location":"","size":"1–10","description":"Performance marketing agency specializing in programmatic, search, and social media advertising.","contact_name":"Philip Rizkalla","contact_email":"phil@floatmediahouse.com","contact_title":"Digital Performance Director","linkedin":"https://www.linkedin.com/company/float-media-house","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"January Spring","website":"https://januaryspring.com","domain":"januaryspring.com","location":"","size":"11–50","description":"Digital marketing company specializing in programmatic, social, and search advertising.","contact_name":"Mackenzie Ligas","contact_email":"mackenzie@januaryspring.com","contact_title":"Director of Business Development","linkedin":"https://www.linkedin.com/company/january-spring","email_status":"Not Verified","revenue":"1 - 10 Million"},{"name":"Videsta","website":"https://videsta.io","domain":"videsta.io","location":"","size":"11–50","description":"Programmatic advertising platform focused on Connected TV and in-app video inventory.","contact_name":"Guy Sinbeti","contact_email":"guy@videsta.io","contact_title":"CEO","linkedin":"https://www.linkedin.com/company/videsta","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"AdaptMX","website":"https://www.adaptmx.com/","domain":"adaptmx.com","location":"Boston, Massachusetts","size":"11–50","description":"Enterprise software for brands, agencies, DSPs, SSPs, and publishers in advertising and digital media.","contact_name":"Nick Jacob","contact_email":"nick.jacob@adaptmx.com","contact_title":"CTO","linkedin":"https://www.linkedin.com/company/adaptmx/","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"DrivePG","website":"https://drivepg.com","domain":"drivepg.com","location":"Los Angeles, California","size":"51–100","description":"Retail media ad tech and agency services focused on profitable growth across Amazon and digital channels.","contact_name":"Ken Smutny","contact_email":"ken@drivepg.com","contact_title":"Founder and CEO","linkedin":"https://www.linkedin.com/company/drivepg","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Bucksense","website":"http://www.bucksense.com","domain":"bucksense.com","location":"New York, New York","size":"11–50","description":"Marketing technology company specializing in a comprehensive programmatic advertising platform.","contact_name":"Geetha C.","contact_email":"geetha.chandra@bucksense.com","contact_title":"Vice President / Finance Controller","linkedin":"https://www.linkedin.com/company/bucksense-inc-","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"CTV Buyer","website":"https://ctvbuyer.com/","domain":"ctvbuyer.com","location":"","size":"11–50","description":"Customizable ad-serving solution for CTV applications. Independent, impartial, performance-focused.","contact_name":"Mark Landon","contact_email":"mark@ctvbuyer.com","contact_title":"Co-Founder & Managing Principal","linkedin":"https://www.linkedin.com/company/ctvbuyer/","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"iPromote","website":"http://www.ipromote.com","domain":"ipromote.com","location":"San Luis Obispo, California","size":"51–100","description":"AI-driven omnichannel digital advertising platform for digital agencies and media companies.","contact_name":"Mitchell Leiman","contact_email":"mitchell@ipromote.com","contact_title":"CEO","linkedin":"https://www.linkedin.com/company/ipromote/","email_status":"Not Verified","revenue":"1 - 10 Million"},{"name":"Bocca Media","website":"https://bocca-media.com","domain":"bocca-media.com","location":"Seattle, Washington State","size":"1–10","description":"End-to-end programmatic advertising technology for mobile, CTV and desktop.","contact_name":"Deidra Rasmussen","contact_email":"deidra.rasmussen@bocca-media.com","contact_title":"Account Executive","linkedin":"https://www.linkedin.com/company/bocca-media","email_status":"Not Verified","revenue":"<1 Million"},{"name":"Teriflic Media","website":"https://teriflicmedia.com","domain":"teriflicmedia.com","location":"Sheridan, Wyoming","size":"1–10","description":"Programmatic advertising and ad technology solutions across CTV, display, video, mobile, and audio.","contact_name":"Vishva Patel","contact_email":"vishva@teriflicmedia.com","contact_title":"Founder and CEO","linkedin":"https://www.linkedin.com/company/teriflic-media","email_status":"Not Verified","revenue":"1 - 10 Million"},{"name":"TaraStream","website":"https://tarastream.com","domain":"tarastream.com","location":"Orlando, Florida","size":"1–10","description":"CTV advertising company specializing in data-driven campaigns through strategic partnerships.","contact_name":"Roi Feldman","contact_email":"roi.feldman@tarastream.com","contact_title":"Vice President","linkedin":"https://www.linkedin.com/company/tarastream","email_status":"Not Verified","revenue":"1 - 10 Million"},{"name":"Real Audiences","website":"https://realaudiences.com","domain":"realaudiences.com","location":"","size":"1–10","description":"DSP platform for advertisers to efficiently manage and optimize digital advertising campaigns.","contact_name":"Mariano Alborés","contact_email":"mariano@realaudiences.com","contact_title":"CTO","linkedin":"https://www.linkedin.com/company/real-audiences","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Cybba","website":"http://cybba.com","domain":"cybba.com","location":"Boston, Massachusetts","size":"51–100","description":"Digital advertising company specializing in data-driven, full-funnel marketing solutions.","contact_name":"Stephen Polinsky","contact_email":"stephen.polinsky@cybba.com","contact_title":"CEO","linkedin":"https://www.linkedin.com/company/cybbainc/","email_status":"Verified","revenue":"10 - 50 Million"},{"name":"Origin Media","website":"https://www.corp.originmedia.tv","domain":"corp.originmedia.tv","location":"Seattle, Washington State","size":"11–50","description":"Creative technology solutions transforming traditional CTV advertising into dynamic, personalized experiences.","contact_name":"Freddie Godfrey","contact_email":"fgodfrey@originmedia.tv","contact_title":"Co-Founder | CEO","linkedin":"https://www.linkedin.com/company/originmedia","email_status":"Verified","revenue":"50 - 100 Million"},{"name":"Genius Monkey","website":"http://www.geniusmonkey.com","domain":"geniusmonkey.com","location":"Gilbert, Arizona","size":"11–50","description":"Digital advertising technology company specializing in fully managed, programmatic advertising solutions.","contact_name":"Jeremy Hudgens","contact_email":"jeremy@geniusmonkey.com","contact_title":"CEO","linkedin":"https://www.linkedin.com/company/genius-monkey","email_status":"Verified","revenue":"<1 Million"},{"name":"BluTonic","website":"http://www.blutonic.com","domain":"blutonic.com","location":"Los Angeles, California","size":"1–10","description":"Digital media company specializing in advanced advertising solutions for publishers and advertisers.","contact_name":"Rebecca Leong","contact_email":"rebecca@blutonic.com","contact_title":"Director of Media","linkedin":"https://www.linkedin.com/company/blutonic-inc-","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Allied Media","website":"https://alliedteam.org","domain":"alliedteam.org","location":"","size":"11–50","description":"Helps agencies and media buyers get better ad buys for Streaming TV, CTV, OTT, and Programmatic.","contact_name":"Chris Talbot","contact_email":"ct@alliedteam.org","contact_title":"Founder and Partner","linkedin":"https://www.linkedin.com/company/alliedteam","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"SpotlightIQ","website":"https://www.spotlightiq.com","domain":"spotlightiq.com","location":"Ohio","size":"1–10","description":"B2B connected TV advertising platform focused on account-based television for marketers.","contact_name":"Sean Nowlin","contact_email":"sean@spotlightiq.com","contact_title":"Founder / CEO","linkedin":"https://www.linkedin.com/company/spotlightiq","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Noble-Sheets","website":"https://noblesheets.com","domain":"noblesheets.com","location":"Cincinnati, Ohio","size":"1–10","description":"Programmatic digital advertising and media buying services for agencies and brands.","contact_name":"Mike Blackney","contact_email":"mike@noblesheets.com","contact_title":"Managing Director","linkedin":"https://www.linkedin.com/company/noble-sheets","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"BrightLine","website":"http://www.brightline.tv","domain":"brightline.tv","location":"New York, New York","size":"51–100","description":"Interactive ad solutions for connected TV with proprietary ad products, ad server, and analytics.","contact_name":"Jacqueline Corbelli","contact_email":"jcorbelli@brightline.tv","contact_title":"Founder, Chairman, CEO","linkedin":"http://www.linkedin.com/company/534233","email_status":"Not Verified","revenue":"10 - 50 Million"},{"name":"AdSultans","website":"https://adsultans.com","domain":"adsultans.com","location":"New York, New York","size":"1–10","description":"Premium TV advertising solutions for SMBs with 25+ years of adtech experience.","contact_name":"Abdulkareem Alokush","contact_email":"abdulkareem.alokush@adsultans.com","contact_title":"Founder","linkedin":"https://www.linkedin.com/company/adsultans","email_status":"Not Verified","revenue":"1 - 10 Million"},{"name":"Vimay Group","website":"https://vimay.group","domain":"vimay.group","location":"Miami, Florida","size":"1–10","description":"Ad-tech and monetization solutions connecting publishers with demand partners and programmatic buyers.","contact_name":"Mercedes Mayo","contact_email":"mercedes@vimay.group","contact_title":"Account Manager","linkedin":"https://www.linkedin.com/company/vimay-group","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Storygize","website":"http://www.storygize.com","domain":"storygize.com","location":"Santa Barbara, California","size":"11–50","description":"Native advertisement platform for content marketers consolidating the native marketplace.","contact_name":"David Osman","contact_email":"dosman@storygize.com","contact_title":"CEO & Co-founder","linkedin":"https://www.linkedin.com/company/storygize/","email_status":"Not Verified","revenue":"1 - 10 Million"},{"name":"Wavefront TV","website":"http://www.wavefront.tv","domain":"wavefront.tv","location":"","size":"1–10","description":"Software-and-services solutions for publishers in the connected TV industry.","contact_name":"Louis Giocondo","contact_email":"louis.giocondo@wavefront.tv","contact_title":"Founder","linkedin":"https://www.linkedin.com/company/wavefront-tv","email_status":"Not Verified","revenue":"1 - 10 Million"},{"name":"IMP Connected","website":"https://impconnected.com","domain":"impconnected.com","location":"","size":"1–10","description":"CTV advertising agency crafting campaigns to engage audiences while they view streaming content.","contact_name":"Ruben Hernandez","contact_email":"rubenh@impadvertising.com","contact_title":"President / CEO","linkedin":"https://www.linkedin.com/company/99468761","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Team Media","website":"https://teammedia.digital","domain":"teammedia.digital","location":"","size":"1–10","description":"Digital advertising agency specializing in programmatic media execution and DOOH advertising.","contact_name":"Troy Osborne","contact_email":"troy@teammedia.digital","contact_title":"Founder / President","linkedin":"https://www.linkedin.com/in/troy-osborne-02a59916","email_status":"Verified","revenue":"<1 Million"},{"name":"Prequel","website":"http://www.prequel.tv","domain":"prequel.tv","location":"New York, New York","size":"1–10","description":"Global leader in cross-device programmatic advertising using data to maximize every dollar spent.","contact_name":"Nadav Golander","contact_email":"nadav@prequel.tv","contact_title":"CEO","linkedin":"https://www.linkedin.com/company/prequel","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Zenon Wholesale Digital Marketing","website":"https://zenonwholesaledigitalmarketing.com","domain":"zenonwholesaledigitalmarketing.com","location":"","size":"1–10","description":"Marketing agency offering CTV, online video, and programmatic services.","contact_name":"Ron Goldstein","contact_email":"ron@zenonwholesaledigitalmarketing.com","contact_title":"Founder","linkedin":"https://www.linkedin.com/company/zenon-wholesale-digital-marketing/","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Amity Digital","website":"https://www.amitydigital.io","domain":"amitydigital.io","location":"","size":"1–10","description":"Maximizes advertiser budgets across desktop, mobile, in-app, CTV, video, and digital audio.","contact_name":"Daria Bashlaeva","contact_email":"daria@amitydigital.io","contact_title":"Director of Ad Platform Operations","linkedin":"https://www.linkedin.com/company/amitydigital","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Yosemite Consulting","website":"https://www.yosemiteconsulting.com","domain":"yosemiteconsulting.com","location":"","size":"11–50","description":"Community-based digital media company providing persuasion advertising targeting the right people.","contact_name":"Andrea Ambrosia","contact_email":"andrea.ambrosia@yosemiteconsulting.com","contact_title":"CEO","linkedin":"https://www.linkedin.com/company/yosemite-consulting-llc/","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"multilocal.media","website":"https://www.multilocal.media/","domain":"multilocal.media","location":"New York","size":"51–100","description":"Supply-side curation services for advertisers and purchasers with SSP and custom packaging.","contact_name":"James Leaver","contact_email":"james@multilocal.media","contact_title":"Founder & CEO","linkedin":"https://www.linkedin.com/company/multilocalmedia/","email_status":"Verified","revenue":"<1 Million"},{"name":"Casual Precision","website":"https://www.casualprecision.com","domain":"casualprecision.com","location":"","size":"11–50","description":"Advertising agency specializing in media planning and buying for radio, TV, OTT CTV, streaming, and podcasts.","contact_name":"Brett Charest","contact_email":"brett@casualprecision.com","contact_title":"CEO/Founder","linkedin":"https://www.linkedin.com/company/casual-precision-llc","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Krush Media","website":"http://www.krushmedia.com","domain":"krushmedia.com","location":"Pasadena, California","size":"11–50","description":"Full-service digital advertising and media company specializing in programmatic and multi-screen campaigns.","contact_name":"Jeff Chi","contact_email":"jeff.chi@krushmedia.com","contact_title":"Co-Founder and CEO","linkedin":"https://www.linkedin.com/company/krush-media-group/","email_status":"Verified","revenue":"10 - 50 Million"},{"name":"CTV Blueprint","website":"https://ctvblueprint.com","domain":"ctvblueprint.com","location":"Chicago, Illinois","size":"1–10","description":"Navigates complexities of streaming campaigns, specializing in streaming TV and radio advertising.","contact_name":"Allan Foytik","contact_email":"allan@ctvblueprint.com","contact_title":"Director of Streaming Advertising","linkedin":"https://www.linkedin.com/company/ctv-blueprint","email_status":"Verified","revenue":"<1 Million"},{"name":"ExactDrive","website":"https://www.exactdrive.com","domain":"exactdrive.com","location":"","size":"1–10","description":"Helps ad agencies advertise online more efficiently through real-time media buying technology.","contact_name":"Eric Greener","contact_email":"eric.greener@exactdrive.com","contact_title":"Partner","linkedin":"http://www.linkedin.com/company/967812","email_status":"Verified","revenue":"<1 Million"},{"name":"Crowd Louder Media","website":"https://crowdlouder.com","domain":"crowdlouder.com","location":"Atlanta","size":"1–10","description":"Tailored audiences and hand-selected media for programmatic advertisers, publishers, and agencies.","contact_name":"John Davis","contact_email":"john@crowdlouder.com","contact_title":"Director of Audience Development","linkedin":"https://www.linkedin.com/company/crowdlouder","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"OpenGlass","website":"https://openglass.tv","domain":"openglass.tv","location":"New York, New York","size":"1–10","description":"Supply-side platform focused on advanced connected TV ad formats for streaming publishers.","contact_name":"Jason Kim","contact_email":"jason.kim@openglass.tv","contact_title":"Co-founder and CPO","linkedin":"https://www.linkedin.com/company/openglass","email_status":"Not Verified","revenue":""},{"name":"Simplicity Media","website":"https://simplicitymedia.com","domain":"simplicitymedia.com","location":"Irvine, California","size":"11–50","description":"Performance-driven media agency helping brands grow through data-driven programmatic media including CTV.","contact_name":"James Fink","contact_email":"jfink@simplicitymedia.com","contact_title":"SVP, Growth and Partnerships","linkedin":"https://www.linkedin.com/in/harrylangenberg","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"BidMind","website":"http://www.bidmind.com","domain":"bidmind.com","location":"","size":"1–10","description":"Omnichannel programmatic advertising platform delivering ads across DOOH, audio, CTV/OTT, mobile, desktop.","contact_name":"Volodymyr Slynko","contact_email":"volodymyr.slynko@bidmind.com","contact_title":"Public Relations Specialist","linkedin":"https://www.linkedin.com/company/bidmind/","email_status":"Not Verified","revenue":"100 - 500 Million"},{"name":"Blue Gorilla Digital","website":"http://www.bluegorilladigital.com","domain":"bluegorilladigital.com","location":"","size":"11–50","description":"Programmatic digital advertising services targeting audiences across all devices and customer journey.","contact_name":"Joan Scirrotto","contact_email":"joan@bluegorilladigital.com","contact_title":"Vice President","linkedin":"https://www.linkedin.com/company/blue-gorilla-digital/","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Adduro","website":"https://adduro.io","domain":"adduro.io","location":"Meredith, New Hampshire","size":"1–10","description":"Strategic OTT advertising platform helping brands build presence through CTV and online video campaigns.","contact_name":"Brandt Bodamer","contact_email":"brandt@adduro.io","contact_title":"Founder & CEO","linkedin":"https://www.linkedin.com/company/goadduroio","email_status":"Verified","revenue":""},{"name":"TruffleTV","website":"https://truffletv.com","domain":"truffletv.com","location":"Wyoming","size":"1–10","description":"Next-generation programmatic digital advertising company specializing in contextual video intelligence.","contact_name":"Paul Cook","contact_email":"paul.cook@truffletv.com","contact_title":"Advisor","linkedin":"https://www.linkedin.com/company/truffletv","email_status":"Not Verified","revenue":""},{"name":"AppMonet","website":"http://www.appmonet.com","domain":"appmonet.com","location":"New York, New York","size":"11–50","description":"Programmatic advertising platform services based in New York.","contact_name":"Jen L.","contact_email":"jen.l.@appmonet.com","contact_title":"Customer Success Manager","linkedin":"https://www.linkedin.com/company/appmonet","email_status":"Not Verified","revenue":"<1 Million"},{"name":"Adbite","website":"https://adbite.com","domain":"adbite.com","location":"","size":"11–50","description":"Programmatic, ad tech, ORTb, supply side platform, demand-side platform, publisher monetization.","contact_name":"Ankit Soni","contact_email":"ankit@adbite.com","contact_title":"CEO","linkedin":"https://www.linkedin.com/company/adbitellc","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Nikitads","website":"https://nikitads.com","domain":"nikitads.com","location":"","size":"1–10","description":"Technology-driven marketing agency connecting top brands to engaged audiences.","contact_name":"Elena Pavlova","contact_email":"elena.pavlova@nikitads.com","contact_title":"Team Lead","linkedin":"https://www.linkedin.com/company/nikitads","email_status":"Not Verified","revenue":"<1 Million"},{"name":"TheViewPoint","website":"http://www.theviewpoint.com","domain":"theviewpoint.com","location":"New York, New York","size":"11–50","description":"Intelligent CTV infrastructure that automates direct media sales streamlining ad transactions.","contact_name":"Daniel Elad","contact_email":"daniel@theviewpoint.com","contact_title":"VP, Publisher Platform","linkedin":"https://www.linkedin.com/company/theviewpoint/","email_status":"Verified","revenue":"100 - 500 Million"},{"name":"PK4 Media","website":"http://www.pk4media.com","domain":"pk4media.com","location":"Los Angeles, California","size":"1–10","description":"Advertising technology platform offering digital display and video advertising across desktop, mobile and tablet.","contact_name":"Tom Alexander","contact_email":"toma@pk4media.com","contact_title":"CEO","linkedin":"http://www.linkedin.com/company/pk4-media","email_status":"Verified","revenue":"10 - 50 Million"},{"name":"Pinpoint Digital","website":"https://pinpointdigital.co","domain":"pinpointdigital.co","location":"Des Moines, Iowa","size":"1–10","description":"Digital advertising agency rethinking ad buying with transparency, agility, and innovation.","contact_name":"Scott Fowler","contact_email":"scott.fowler@pinpointdigital.co","contact_title":"Marketing and Advertising","linkedin":"https://www.linkedin.com/company/pinpoint-digital-advertising","email_status":"Not Verified","revenue":"1 - 10 Million"},{"name":"Variable Media Agency","website":"http://variable.media","domain":"variable.media","location":"","size":"1–10","description":"Analytics agency providing transparent, results-driven media planning, buying, and analytics.","contact_name":"Cory Henke","contact_email":"cory@variable.media","contact_title":"Founder | CEO","linkedin":"https://www.linkedin.com/company/variable-media","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"SilverBack Advertising","website":"http://www.silverbackadvertising.com","domain":"silverbackadvertising.com","location":"","size":"11–50","description":"Full-service advertising agency providing innovative solutions to drive business growth.","contact_name":"Shane Stender","contact_email":"shane.stender@silverbackadvertising.com","contact_title":"Senior Vice President and Managing Partner","linkedin":"https://www.linkedin.com/company/silverback-advertising/","email_status":"Verified","revenue":"<1 Million"},{"name":"PGAM Media","website":"https://pgammedia.com","domain":"pgammedia.com","location":"Coral Gables, Florida","size":"11–50","description":"Connects brands with high-intent users through data-driven performance marketing combining SSP and DSP.","contact_name":"Priyesh Patel","contact_email":"priyesh.patel@pgammedia.com","contact_title":"Founder","linkedin":"https://www.linkedin.com/company/pgam-media","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Affiliation","website":"https://www.affiliation-group.com","domain":"affiliation-group.com","location":"New York, New York","size":"11–50","description":"Marketing and media agency offering programmatic advertising across display, mobile, CTV, audio, and DOOH.","contact_name":"Robert Markum","contact_email":"robert@affiliation-group.com","contact_title":"Director Of Paid Media & Digital Strategy","linkedin":"https://www.linkedin.com/company/affiliationgroup","email_status":"Not Verified","revenue":"<1 Million"},{"name":"Take It In House","website":"https://takeitinhouse.com","domain":"takeitinhouse.com","location":"","size":"1–10","description":"Comprehensive media support partner specializing in Media Strategy and Buying for enterprise and mid-market clients.","contact_name":"Mallory Ming","contact_email":"mallory@takeitinhouse.com","contact_title":"Creative Director","linkedin":"https://www.linkedin.com/company/takeitinhouse","email_status":"Verified","revenue":"<1 Million"},{"name":"Cross Device Media","website":"https://crossdevicemediagroup.com/","domain":"crossdevicemediagroup.com","location":"","size":"1–10","description":"Strategic media planning, programmatic media, and paid search services.","contact_name":"Paul Audino","contact_email":"paul@crossdevicemediagroup.com","contact_title":"President/Founder","linkedin":"https://www.linkedin.com/company/cross-device-media-group/","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"NOV Digital","website":"https://www.novdigital.com","domain":"novdigital.com","location":"Los Angeles, California","size":"1–10","description":"Digital marketing and media services for automotive, retail, and restaurants including programmatic and CTV.","contact_name":"Sean Cato","contact_email":"sean@novdigital.com","contact_title":"VP of Media and Marketing Operations","linkedin":"https://www.linkedin.com/company/november-digital-associates-inc/","email_status":"Verified","revenue":"<1 Million"},{"name":"Umbrella Digital","website":"https://umbrella-digital.io","domain":"umbrella-digital.io","location":"","size":"11–50","description":"Digital marketing including social media advertising, programmatic audio, cross device display.","contact_name":"Arto Torosoglu","contact_email":"arto@umbrelladm.com","contact_title":"CEO / Founder","linkedin":"https://www.linkedin.com/company/umbrella-digital-inc","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Ad Channel Exchange","website":"https://www.adchannel.exchange","domain":"adchannel.exchange","location":"","size":"1–10","description":"Online advertising company offering video ads and featured ad network profiling.","contact_name":"Yash Yadav","contact_email":"yash.yadav@adchannel.exchange","contact_title":"Director Of Business Development","linkedin":"https://www.linkedin.com/company/ad-channel-exchange-ltd/","email_status":"Not Verified","revenue":"1 - 10 Million"},{"name":"Vandelay Media","website":"https://www.vandelay-media.com","domain":"vandelay-media.com","location":"Miami Beach, Florida","size":"1–10","description":"Programmatic advertising services connecting clients to premium global inventory across all devices.","contact_name":"Keith Gamble","contact_email":"keith.gamble@vandelay-media.com","contact_title":"Marketing Manager","linkedin":"https://www.linkedin.com/company/vandelay-media","email_status":"Not Verified","revenue":"<1 Million"},{"name":"Adte","website":"https://www.adte.com","domain":"adte.com","location":"Santa Monica, California","size":"11–50","description":"Unified CTV advertising platform connecting demand and supply for data-driven video campaigns.","contact_name":"Yanir Yudovich","contact_email":"yanir@adte.com","contact_title":"CEO","linkedin":"https://www.linkedin.com/company/adtestream","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Media At Every Turn","website":"https://mediaateveryturn.com","domain":"mediaateveryturn.com","location":"Grapevine, Texas","size":"1–10","description":"Integrated advertising services combining digital campaigns with outdoor billboard media planning.","contact_name":"Eric Sickman","contact_email":"eric.sickman@zamediainc.com","contact_title":"President","linkedin":"https://www.linkedin.com/company/za-media-inc","email_status":"Not Verified","revenue":"1 - 10 Million"},{"name":"Oray Ads","website":"https://orayads.com","domain":"orayads.com","location":"","size":"1–10","description":"Programmatic marketing, social media, video production, email marketing, and digital marketing services.","contact_name":"Haibin Lin","contact_email":"lin@orayads.com","contact_title":"CEO","linkedin":"https://www.linkedin.com/company/oray-ads-limited/","email_status":"Verified","revenue":"<1 Million"},{"name":"Simple Media Buying","website":"https://simplemediabuying.com","domain":"simplemediabuying.com","location":"New York, New York","size":"1–10","description":"Simple Digital Media Buying handling Media buying, Social Media, OTT, Linear TV, and SEM/Search.","contact_name":"Clint White","contact_email":"clint.white@simplemediabuying.com","contact_title":"Founder & CEO","linkedin":"https://www.linkedin.com/company/simple-media-buying","email_status":"Not Verified","revenue":""},{"name":"ToDigital Corp.","website":"https://todigital.co","domain":"todigital.co","location":"Brooklyn, New York","size":"1–10","description":"Full service multi-channel digital agency focused on paid media and social branding.","contact_name":"Kevin Shi","contact_email":"kevin.shi@todigital.co","contact_title":"Software Developer","linkedin":"https://www.linkedin.com/company/todigital-co","email_status":"Not Verified","revenue":"<1 Million"},{"name":"Community Media","website":"https://communitymedia.io","domain":"communitymedia.io","location":"Chicago, Illinois","size":"1–10","description":"Advisory for digital media and end-to-end management of display and video activations for agencies and brands.","contact_name":"James L.","contact_email":"james@wearecommunitymedia.com","contact_title":"Founder & GM","linkedin":"https://www.linkedin.com/company/communitygroup-media","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Motus Media","website":"https://motusmedia.co","domain":"motusmedia.co","location":"New York, New York","size":"1–10","description":"Boutique digital advertising and marketing agency with 20+ years experience in branded content and adtech.","contact_name":"Arkady Fridman","contact_email":"arkady@motusmediagroup.com","contact_title":"Founder","linkedin":"https://www.linkedin.com/company/6381500","email_status":"Verified","revenue":"<1 Million"},{"name":"Cross Audience","website":"https://crossaudience.com","domain":"crossaudience.com","location":"","size":"1–10","description":"Mobile platform delivering contextually relevant ads to 200M+ unique users across 2000+ sites and apps.","contact_name":"Will Levasseur","contact_email":"will@crossaudience.com","contact_title":"Sales & Account Management","linkedin":"https://www.linkedin.com/company/cross-audience","email_status":"Not Verified","revenue":"1 - 10 Million"},{"name":"Swell Media","website":"https://www.swell-media.com","domain":"swell-media.com","location":"","size":"11–50","description":"Strategic media agency offering comprehensive media planning and media buying services including PPC.","contact_name":"Joseph McConellogue","contact_email":"jmcconellogue@swell-media.com","contact_title":"CEO","linkedin":"https://www.linkedin.com/company/swell-media","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Varro Media","website":"https://varromedia.com","domain":"varromedia.com","location":"Chicago, Illinois","size":"1–10","description":"Certified minority-owned adtech and digital advertising company focused on audience-driven campaigns.","contact_name":"Ted Vernon","contact_email":"ted@varromedia.com","contact_title":"Board Member & Advisor","linkedin":"https://www.linkedin.com/company/varro-media","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"ReachFire","website":"http://reachfiredigital.com","domain":"reachfiredigital.com","location":"","size":"1–10","description":"Omnichannel digital advertising agency specializing in performance marketing across Native, video, and display.","contact_name":"Jordan Swanson","contact_email":"jordan@reachfiredigital.com","contact_title":"Founder and President","linkedin":"https://www.linkedin.com/company/reachfire/","email_status":"Verified","revenue":"<1 Million"},{"name":"Magnitude","website":"http://www.magnitudeagency.com","domain":"magnitudeagency.com","location":"Carmel, Indiana","size":"1–10","description":"Marketing and digital agency providing brand strategy, marketing planning, and creative production.","contact_name":"Katie Terrell","contact_email":"katie.terrell@magnitudeagency.com","contact_title":"Director of Operations","linkedin":"https://www.linkedin.com/company/magnitude-llc","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Blue Chip Advertising","website":"https://bluechipadvertising.com","domain":"bluechipadvertising.com","location":"Baltimore, Maryland","size":"1–10","description":"Strategic partner using data-driven approach to curate customized advertising solutions.","contact_name":"Matt Bregel","contact_email":"matt@bluechipadvertising.com","contact_title":"Co-Founder","linkedin":"https://www.linkedin.com/company/99261772","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Disrupt Social","website":"https://disrupt.social","domain":"disrupt.social","location":"","size":"1–10","description":"Performance marketing agency specializing in DTC brands through creative, targeted media buying, and data.","contact_name":"Evan Hart","contact_email":"e@disrupt.social","contact_title":"CEO","linkedin":"https://www.linkedin.com/company/disrupt-social","email_status":"Verified","revenue":"<1 Million"},{"name":"Tri Media","website":"https://www.tri.media","domain":"tri.media","location":"Encino, California","size":"1–10","description":"Digital media consultancy and media buying agency managing online advertising campaigns.","contact_name":"Meenal Darole","contact_email":"meenal@tri.media","contact_title":"Business Development Specialist","linkedin":"https://www.linkedin.com/company/trimediaca","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Wolkcom","website":"https://wolkcom.com","domain":"wolkcom.com","location":"","size":"1–10","description":"Digital agency focused on inbound marketing strategies and programmatic advertising.","contact_name":"Robert Wolk","contact_email":"rwolk@wolkcom.com","contact_title":"Managing Partner","linkedin":"https://www.linkedin.com/company/wolkcom","email_status":"Verified","revenue":""},{"name":"Advertisingmax","website":"https://advertisingmax.online","domain":"advertisingmax.online","location":"","size":"1–10","description":"Additional revenue solutions for agencies through advertising and incentive programs.","contact_name":"Edgars Boitmanis","contact_email":"edgars.boitmanis@advertisingmax.online","contact_title":"Incentive Program Manager","linkedin":"https://www.linkedin.com/company/advertising-max","email_status":"Not Verified","revenue":"1 - 10 Million"},{"name":"Pubtegic","website":"https://pubtegic.com","domain":"pubtegic.com","location":"","size":"1–10","description":"Digital marketing and advertising solutions specializing in AI and machine learning campaigns.","contact_name":"Georgiana Choi","contact_email":"georgiana.choi@pubtegic.com","contact_title":"Digital Account Director","linkedin":"https://www.linkedin.com/company/pubtegic/","email_status":"Not Verified","revenue":"1 - 10 Million"},{"name":"Adsunite","website":"https://adsunite.com","domain":"adsunite.com","location":"California","size":"1–10","description":"Programmatic agency for advertisers and publishers with global premium inventory and audiences.","contact_name":"Chris Young","contact_email":"chris.young@adsunite.com","contact_title":"Business Development Specialist","linkedin":"https://www.linkedin.com/company/adsunite","email_status":"Not Verified","revenue":"<1 Million"},{"name":"AdSanity","website":"https://adsanity.tech","domain":"adsanity.tech","location":"Chicago, Illinois","size":"1–10","description":"Viewable-ads technology across TV and Programmatic Digital including Search, Display, Social, Native, and Radio.","contact_name":"Anita Mason","contact_email":"anita.mason@adsanity.tech","contact_title":"Director Strategic Partnerships","linkedin":"https://www.linkedin.com/company/adsanity","email_status":"Not Verified","revenue":"1 - 10 Million"},{"name":"Enradius","website":"http://www.enradius.com","domain":"enradius.com","location":"Baltimore, Maryland","size":"11–50","description":"Digital marketing company specializing in strategic, data-driven, geo-targeted advertising solutions.","contact_name":"Rob Andreski","contact_email":"rob@enradius.com","contact_title":"VP, Sales","linkedin":"https://www.linkedin.com/company/enradius","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Advolution, Inc.","website":"https://www.advolutioninc.com","domain":"advolutioninc.com","location":"Bristol, Rhode Island","size":"1–10","description":"Media planning and buying services for brands and agencies including programmatic and CTV.","contact_name":"Gina McKenzie","contact_email":"gina@advolutioninc.com","contact_title":"President","linkedin":"https://www.linkedin.com/company/advolution-inc","email_status":"Verified","revenue":"<1 Million"},{"name":"BTR Media","website":"https://btrmedia.com","domain":"btrmedia.com","location":"Bentonville, Virginia","size":"11–50","description":"Retail media agency managing advertising and growth strategy across Amazon, Walmart, Instacart, and more.","contact_name":"Destaney Wishon","contact_email":"destaney@btrmedia.com","contact_title":"CEO & Co-Founder","linkedin":"https://www.linkedin.com/company/wearebtr","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Imprint Adtech","website":"https://imprintadtech.com","domain":"imprintadtech.com","location":"Orange County","size":"1–10","description":"Specializes in digital video advertising, connected TV, and sponsored content for businesses.","contact_name":"Cynthia Kirkeby","contact_email":"cynthia.kirkeby@imprintadtech.com","contact_title":"CVO","linkedin":"https://www.linkedin.com/company/imprint-adtech","email_status":"Not Verified","revenue":"<1 Million"},{"name":"The Ad Factory","website":"https://superfastchannels.com","domain":"superfastchannels.com","location":"Honolulu, Hawaii","size":"1–10","description":"CTV advertising platform helping media property owners, advertisers, and creators monetize ad inventory.","contact_name":"Kim Kubo","contact_email":"kim@superfastchannels.com","contact_title":"Head of Content & Distribution","linkedin":"https://www.linkedin.com/company/superfastchannels","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Digital Branding LLC","website":"http://digitalbrandingllc.com","domain":"digitalbrandingllc.com","location":"","size":"1–10","description":"Advertising and online media agency providing targeted online marketing solutions to advertisers.","contact_name":"James Walthall","contact_email":"jwalthall@digitalbrandingllc.com","contact_title":"Founder","linkedin":"https://www.linkedin.com/company/digital-branding-llc/","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Mind Tank","website":"https://mindtankmedia.com","domain":"mindtankmedia.com","location":"","size":"1–10","description":"Portfolio of diverse vertical brands connecting premium advertising partners using data-driven technology.","contact_name":"Tyler Cooley","contact_email":"tyler@mindtankmedia.com","contact_title":"Co-Founder","linkedin":"https://www.linkedin.com/company/mind-tank-media/","email_status":"Verified","revenue":"1 - 10 Million"},{"name":"Eventually A Castle","website":"https://eventuallyacastle.com","domain":"eventuallyacastle.com","location":"","size":"1–10","description":"Business growth and consulting firm specializing in CTV/OTT, digital operations, and client success.","contact_name":"Andrew Baritz","contact_email":"andrew@eventuallyacastle.com","contact_title":"CEO","linkedin":"https://www.linkedin.com/company/eventually-a-castle","email_status":"Verified","revenue":"<1 Million"},{"name":"Vohl Agency","website":"https://vohlagency.com","domain":"vohlagency.com","location":"Roswell","size":"1–10","description":"Digital marketing agency specializing in digital advertising intelligence and innovative solutions.","contact_name":"Vahid N'dobe","contact_email":"vahid@vohlagency.com","contact_title":"Founder & CIO","linkedin":"https://www.linkedin.com/company/vohl-technologies","email_status":"Verified","revenue":"1 - 10 Million"}];

// ── SQLite helpers ────────────────────────────────────────────────────────────
function initDB(SQL) {
  const db = new SQL.Database();
  db.run(`CREATE TABLE IF NOT EXISTS agencies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT, website TEXT, domain TEXT,
    specialties TEXT, location TEXT, size TEXT,
    source TEXT, contact_name TEXT, contact_title TEXT,
    contact_email TEXT, linkedin TEXT, description TEXT,
    email_status TEXT, revenue TEXT,
    enriched INTEGER DEFAULT 1,
    added_at TEXT
  )`);
  return db;
}
function dbAll(db, sql, params=[]) {
  const stmt = db.prepare(sql); stmt.bind(params);
  const rows=[]; while(stmt.step()) rows.push(stmt.getAsObject()); stmt.free(); return rows;
}
function dbRun(db, sql, params=[]) { db.run(sql, params); }
function persist(db) {
  const d=db.export();
  try { localStorage.setItem("na_ag_db", btoa(String.fromCharCode(...d))); } catch(e){}
}

// ── CSS ───────────────────────────────────────────────────────────────────────
const css = `
.ag{font-family:var(--font-sans);font-size:15px;color:var(--color-text-primary);padding:1.5rem 0}
.ag-tabs{display:flex;border-bottom:.5px solid var(--color-border-tertiary);margin-bottom:1.5rem}
.ag-tab{padding:10px 18px;font-size:14px;cursor:pointer;background:none;border:none;border-bottom:2px solid transparent;color:var(--color-text-secondary);transition:all .15s}
.ag-tab.on{color:var(--color-text-primary);border-bottom-color:var(--color-text-primary)}
.ag-tab:hover:not(.on){color:var(--color-text-primary)}
.ag-card{background:var(--color-background-primary);border:.5px solid var(--color-border-tertiary);border-radius:var(--border-radius-lg);padding:1.25rem;margin-bottom:1rem}
.ag-field{margin-bottom:1rem}
.ag-lbl{display:block;font-size:13px;color:var(--color-text-secondary);margin-bottom:6px}
.ag-input{width:100%;padding:8px 12px;border:.5px solid var(--color-border-tertiary);border-radius:var(--border-radius-md);font-size:14px;background:var(--color-background-primary);color:var(--color-text-primary)}
.ag-select{width:100%;padding:8px 12px;border:.5px solid var(--color-border-tertiary);border-radius:var(--border-radius-md);font-size:14px;background:var(--color-background-primary);color:var(--color-text-primary)}
.ag-btn{padding:8px 16px;border:.5px solid var(--color-border-secondary);border-radius:var(--border-radius-md);font-size:14px;cursor:pointer;background:var(--color-background-primary);color:var(--color-text-primary);transition:background .1s}
.ag-btn:hover{background:var(--color-background-secondary)}
.ag-btn:disabled{opacity:.5;cursor:not-allowed}
.ag-btn-p{background:#185FA5;color:#fff;border-color:#185FA5}
.ag-btn-p:hover{background:#0C447C}
.ag-btn-sm{padding:5px 12px;font-size:13px}
.ag-btn-danger{background:var(--color-background-danger);color:var(--color-text-danger);border-color:var(--color-border-danger)}
.ag-row2{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
.ag-row3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:1rem}
.ag-metric{background:var(--color-background-secondary);border-radius:var(--border-radius-md);padding:1rem;text-align:center}
.ag-metric-val{font-size:24px;font-weight:500}
.ag-metric-lbl{font-size:13px;color:var(--color-text-secondary);margin-top:4px}
.ag-badge{display:inline-block;font-size:11px;padding:2px 8px;border-radius:var(--border-radius-md);white-space:nowrap}
.ag-badge-v{background:#E1F5EE;color:#0F6E56}
.ag-badge-nv{background:var(--color-background-secondary);color:var(--color-text-secondary)}
.ag-badge-cyndx{background:#E6F1FB;color:#185FA5}
.ag-badge-web{background:#EEEDFE;color:#534AB7}
.ag-badge-manual{background:#FAECE7;color:#993C1D}
.ag-alert{padding:10px 14px;border-radius:var(--border-radius-md);font-size:13px;margin-bottom:1rem;line-height:1.6}
.ag-alert-info{background:var(--color-background-info);color:var(--color-text-info)}
.ag-alert-success{background:var(--color-background-success);color:var(--color-text-success)}
.ag-alert-danger{background:var(--color-background-danger);color:var(--color-text-danger)}
.ag-sec{font-size:12px;font-weight:500;color:var(--color-text-secondary);text-transform:uppercase;letter-spacing:.05em;margin-bottom:.75rem}
.ag-tbl{width:100%;border-collapse:collapse;font-size:13px}
.ag-tbl th{text-align:left;padding:6px 10px;font-weight:500;color:var(--color-text-secondary);border-bottom:.5px solid var(--color-border-tertiary);font-size:12px;white-space:nowrap}
.ag-tbl td{padding:8px 10px;border-bottom:.5px solid var(--color-border-tertiary);vertical-align:middle}
.ag-tbl tr:last-child td{border-bottom:none}
.ag-scroll{overflow-x:auto}
.ag-empty{text-align:center;padding:2.5rem;color:var(--color-text-secondary);font-size:14px}
.ag-spin{display:inline-block;width:13px;height:13px;border:2px solid currentColor;border-top-color:transparent;border-radius:50%;animation:ag-s .7s linear infinite;vertical-align:-2px;margin-right:5px}
@keyframes ag-s{to{transform:rotate(360deg)}}
.ag-db-bar{display:flex;align-items:center;gap:8px;background:var(--color-background-secondary);border-radius:var(--border-radius-md);padding:8px 12px;font-size:13px;color:var(--color-text-secondary);margin-bottom:1rem}
.ag-db-dot{width:8px;height:8px;border-radius:50%;background:#1D9E75;flex-shrink:0}
.ag-log-box{background:var(--color-background-secondary);border-radius:var(--border-radius-md);padding:1rem;font-size:12px;font-family:var(--font-mono);line-height:1.8;max-height:200px;overflow-y:auto;color:var(--color-text-secondary)}
.ag-log-ok{color:#1D9E75}
.ag-log-err{color:#E24B4A}
.ag-log-info{color:#185FA5}
.ag-chip-row{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:1rem}
.ag-chip{padding:4px 12px;border-radius:99px;font-size:13px;cursor:pointer;border:.5px solid var(--color-border-tertiary);background:var(--color-background-primary);color:var(--color-text-secondary);transition:all .1s}
.ag-chip.on{background:#185FA5;color:#fff;border-color:#185FA5}
.ag-link{color:#185FA5;text-decoration:none;font-size:12px}
.ag-link:hover{text-decoration:underline}
.ag-progress{height:4px;background:var(--color-background-secondary);border-radius:2px;overflow:hidden;margin:8px 0}
.ag-progress-bar{height:100%;background:#185FA5;border-radius:2px;transition:width .3s}
.ag-cyndx-banner{background:linear-gradient(135deg,#E6F1FB 0%,#EBF6FF 100%);border:.5px solid #B8D4EF;border-radius:var(--border-radius-lg);padding:1rem 1.25rem;margin-bottom:1rem;display:flex;align-items:center;gap:12px}
.ag-cyndx-icon{font-size:22px;flex-shrink:0}
.ag-cyndx-text{font-size:13px;color:#185FA5;line-height:1.6}
`;

const SPECIALTIES = ["Social Media","Programmatic","CTV / Connected TV","Display","Video","Performance Media"];
const SEARCH_QUERIES = {
  "Social Media":["top independent social media advertising agencies USA site:agencyspotter.com","best independent social media agency programmatic 2024 site:clutch.co","independent social media buying agencies United States"],
  "Programmatic":["independent programmatic advertising agencies USA site:clutch.co","programmatic media buying agency independent site:agencyspotter.com","top programmatic agencies not holding company USA 2024"],
  "CTV / Connected TV":["CTV connected TV advertising agency independent USA site:clutch.co","connected TV media buying agency independent site:adforum.com","top CTV advertising agencies independent United States 2024"],
};

export default function AgencyScraper() {
  const [tab, setTab] = useState("cyndx");
  const [dbReady, setDbReady] = useState(false);
  const dbRef = useRef(null);

  const [agencies, setAgencies] = useState([]);
  const [filterSource, setFilterSource] = useState("all");
  const [filterVerified, setFilterVerified] = useState("all");
  const [searchQ, setSearchQ] = useState("");

  // cyndx
  const [cyndxImported, setCyndxImported] = useState(false);
  const [cyndxAlert, setCyndxAlert] = useState(null);
  const [filterVer, setFilterVer] = useState("all");

  // scrape
  const [selectedSpecialties, setSelectedSpecialties] = useState(["Social Media","Programmatic","CTV / Connected TV"]);
  const [maxPerQuery, setMaxPerQuery] = useState(10);
  const [scraping, setScraping] = useState(false);
  const [scrapeLog, setScrapeLog] = useState([]);
  const [progress, setProgress] = useState(0);
  const [progressMax, setProgressMax] = useState(1);
  const stopRef = useRef(false);

  // manual
  const [manName, setManName] = useState(""); const [manSite, setManSite] = useState(""); const [manSpec, setManSpec] = useState("Programmatic"); const [manLoc, setManLoc] = useState("");

  // enrich
  const [enriching, setEnriching] = useState(false);
  const [enrichLog, setEnrichLog] = useState([]);

  useEffect(() => {
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.2/sql-wasm.js";
    s.onload = async () => {
      const SQL = await window.initSqlJs({locateFile: f=>`https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.2/${f}`});
      const saved = localStorage.getItem("na_ag_db");
      let db;
      if (saved) { try { db = new SQL.Database(Uint8Array.from(atob(saved), c=>c.charCodeAt(0))); } catch { db = initDB(SQL); } }
      else { db = initDB(SQL); }
      dbRef.current = db;
      setDbReady(true);
      loadAgencies(db);
      // Check if cyndx already imported
      const existing = dbAll(db, "SELECT COUNT(*) as c FROM agencies WHERE source='Cyndx'")[0]?.c || 0;
      if (existing > 0) setCyndxImported(true);
    };
    document.head.appendChild(s);
  }, []);

  function loadAgencies(db) { setAgencies(dbAll(db || dbRef.current, "SELECT * FROM agencies ORDER BY id DESC")); }

  // ── Import Cyndx ──────────────────────────────────────────────────────────
  function importCyndx() {
    const db = dbRef.current;
    let added = 0, dupes = 0;
    CYNDX_DATA.forEach(r => {
      const exists = dbAll(db, "SELECT id FROM agencies WHERE domain=? OR (name=? AND name!='')", [r.domain||"__NONE__", r.name]);
      if (!exists.length) {
        dbRun(db, `INSERT INTO agencies (name,website,domain,specialties,location,size,source,contact_name,contact_title,contact_email,linkedin,description,email_status,revenue,enriched,added_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`,
          [r.name, r.website, r.domain, "Programmatic, CTV, Social", r.location, r.size, "Cyndx",
           r.contact_name, r.contact_title, r.contact_email, r.linkedin, r.description,
           r.email_status, r.revenue, new Date().toISOString()]);
        added++;
      } else { dupes++; }
    });
    persist(db);
    loadAgencies(db);
    setCyndxImported(true);
    setCyndxAlert({type:"success", msg:`✓ Imported ${added} agencies from Cyndx (${dupes} already existed). All 101 visible rows only — hidden rows excluded.`});
  }

  // ── Web scrape ────────────────────────────────────────────────────────────
  function addLog(msg, type="info") { setScrapeLog(prev=>[...prev,{msg,type,t:new Date().toLocaleTimeString()}]); }

  async function runScrape() {
    if (!dbReady) return;
    setScraping(true); stopRef.current = false; setScrapeLog([]);
    const queries = [];
    selectedSpecialties.forEach(spec => { if(SEARCH_QUERIES[spec]) queries.push(...SEARCH_QUERIES[spec].map(q=>({q,spec}))); });
    setProgressMax(queries.length); setProgress(0);
    for (let i=0; i<queries.length; i++) {
      if (stopRef.current) { addLog("Stopped.", "err"); break; }
      const {q, spec} = queries[i];
      addLog(`Searching: "${q}"`, "info");
      try {
        const res = await fetch("/api/anthropic/messages", {
          method:"POST", headers:{"Content-Type":"application/json"},
          body: JSON.stringify({
            model:"claude-sonnet-4-6", max_tokens:1000,
            tools:[{type:"web_search_20250305",name:"web_search"}],
            messages:[{role:"user",content:`Search: "${q}"\n\nFind up to ${maxPerQuery} independent (non-holding-company) advertising agencies specializing in ${spec}.\nReturn ONLY a JSON array, no markdown:\n[{"name":"","website":"","domain":"","location":"city, state","size":"11–50","specialties":"","notes":"one sentence"}]\n- Only real agencies with real websites\n- Exclude WPP, Publicis, Omnicom, IPG, Dentsu\n- Return ONLY the JSON array`}]
          })
        });
        const data = await res.json();
        const text = data.content.filter(b=>b.type==="text").map(b=>b.text).join("\n");
        let arr=[];
        try { const m=text.match(/\[[\s\S]*\]/); if(m) arr=JSON.parse(m[0]); } catch{}
        const db = dbRef.current; let added=0;
        arr.forEach(a=>{
          if(!a.name||!a.website) return;
          const exists = dbAll(db,"SELECT id FROM agencies WHERE domain=? OR name=?",[a.domain||"",a.name]);
          if(!exists.length){
            dbRun(db,`INSERT INTO agencies (name,website,domain,specialties,location,size,source,description,enriched,added_at) VALUES (?,?,?,?,?,?,?,?,0,?)`,
              [a.name,a.website,a.domain||"",a.specialties||spec,a.location||"",a.size||"","Web Search",a.notes||"",new Date().toISOString()]);
            added++;
          }
        });
        persist(db); loadAgencies(db);
        addLog(`✓ ${arr.length} found, ${added} new added`, "ok");
      } catch(e) { addLog(`Error: ${e.message}`, "err"); }
      setProgress(i+1);
      await new Promise(r=>setTimeout(r,1200));
    }
    setScraping(false); addLog("Done.", "ok");
  }

  // ── Enrich ────────────────────────────────────────────────────────────────
  async function enrichAgencies() {
    const db = dbRef.current;
    const unenriched = dbAll(db,"SELECT * FROM agencies WHERE enriched=0 LIMIT 15");
    if (!unenriched.length) { setEnrichLog([{msg:"All enriched already.",type:"ok",t:""}]); return; }
    setEnriching(true); setEnrichLog([]);
    for (const a of unenriched) {
      if (stopRef.current) break;
      setEnrichLog(prev=>[...prev,{msg:`Enriching ${a.name}…`,type:"info",t:new Date().toLocaleTimeString()}]);
      try {
        const res = await fetch("/api/anthropic/messages",{
          method:"POST",headers:{"Content-Type":"application/json"},
          body:JSON.stringify({model:"claude-sonnet-4-6",max_tokens:1000,
            tools:[{type:"web_search_20250305",name:"web_search"}],
            messages:[{role:"user",content:`Find the key decision-maker at "${a.name}" (${a.website}).\nReturn ONLY JSON: {"contact_name":"","contact_title":"","contact_email":"","linkedin":""}\nTarget: CEO, Founder, Managing Director, or Head of Media.\nReturn ONLY the JSON object.`}]})
        });
        const data = await res.json();
        const text = data.content.filter(b=>b.type==="text").map(b=>b.text).join("\n");
        let obj={};
        try { const m=text.match(/\{[\s\S]*?\}/); if(m) obj=JSON.parse(m[0]); } catch{}
        dbRun(db,"UPDATE agencies SET contact_name=?,contact_title=?,contact_email=?,linkedin=?,enriched=1 WHERE id=?",
          [obj.contact_name||"",obj.contact_title||"",obj.contact_email||"",obj.linkedin||"",a.id]);
        persist(db); loadAgencies(db);
        setEnrichLog(prev=>[...prev,{msg:`✓ ${a.name} — ${obj.contact_name||"no contact"}`,type:"ok",t:new Date().toLocaleTimeString()}]);
      } catch(e) { setEnrichLog(prev=>[...prev,{msg:`✗ ${a.name}: ${e.message}`,type:"err",t:""}]); }
      await new Promise(r=>setTimeout(r,1500));
    }
    setEnriching(false);
  }

  // ── Manual add ────────────────────────────────────────────────────────────
  function addManual() {
    if(!manName||!manSite) return;
    const db=dbRef.current; let domain="";
    try{domain=new URL(manSite).hostname.replace("www.","");}catch{}
    dbRun(db,`INSERT INTO agencies (name,website,domain,specialties,location,size,source,enriched,added_at) VALUES (?,?,?,?,?,?,?,0,?)`,
      [manName,manSite,domain,manSpec,manLoc,"","Manual",new Date().toISOString()]);
    persist(db); loadAgencies(db); setManName(""); setManSite(""); setManLoc("");
  }

  function deleteAgency(id) { dbRun(dbRef.current,"DELETE FROM agencies WHERE id=?",[id]); persist(dbRef.current); loadAgencies(dbRef.current); }

  function exportCSV() {
    const headers=["name","website","domain","specialties","location","size","source","contact_name","contact_title","contact_email","linkedin","email_status","revenue","description","added_at"];
    const csv=[headers,...agencies.map(a=>headers.map(h=>`"${(a[h]||"").toString().replace(/"/g,'""')}"`))]
      .map(r=>r.join(",")).join("\n");
    const el=document.createElement("a"); el.href="data:text/csv;charset=utf-8,"+encodeURIComponent(csv); el.download="neural_ads_agencies.csv"; el.click();
  }
  function exportSQLite() {
    const data=dbRef.current.export(); const blob=new Blob([data],{type:"application/octet-stream"});
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="neural_ads_agencies.sqlite"; a.click();
  }
  async function pushToOutreach() {
    const withEmail = agencies.filter(a => a.contact_email);
    if (!withEmail.length) { alert("No contacts with emails yet."); return; }
    const contacts = withEmail.map(a => ({
      id: `ag_${a.id}`,
      first_name: (a.contact_name || "").split(" ")[0] || "",
      last_name: (a.contact_name || "").split(" ").slice(1).join(" ") || "",
      email: a.contact_email,
      title: a.contact_title || "",
      company: a.name,
      linkedin: a.linkedin || "",
    }));
    const { added, skipped } = await pushContactsToOutreach(contacts);
    alert(`${added} new contacts pushed to outreach queue (${skipped} duplicates skipped). Open the Outreach Agent → Prospects tab to review.`);
  }

  // ── Filtered views ────────────────────────────────────────────────────────
  const cyndxRows = agencies.filter(a=>a.source==="Cyndx");
  const filtered = agencies.filter(a=>{
    if(filterSource!=="all" && a.source!==filterSource) return false;
    if(filterVerified==="yes" && a.email_status!=="Verified") return false;
    if(filterVerified==="no" && a.email_status==="Verified") return false;
    if(searchQ && !(a.name+a.location+a.specialties).toLowerCase().includes(searchQ.toLowerCase())) return false;
    return true;
  });
  const filteredCyndx = cyndxRows.filter(a=>{
    if(filterVer==="yes" && a.email_status!=="Verified") return false;
    if(filterVer==="no" && a.email_status==="Verified") return false;
    if(searchQ && !(a.name+a.location).toLowerCase().includes(searchQ.toLowerCase())) return false;
    return true;
  });

  const totalWithEmail = agencies.filter(a=>a.contact_email).length;
  const cyndxVerified = cyndxRows.filter(a=>a.email_status==="Verified").length;

  const sourceBadge = s => {
    if(s==="Cyndx") return <span className="ag-badge ag-badge-cyndx">Cyndx</span>;
    if(s==="Web Search") return <span className="ag-badge ag-badge-web">Web</span>;
    return <span className="ag-badge ag-badge-manual">Manual</span>;
  };
  const verBadge = s => s==="Verified"
    ? <span className="ag-badge ag-badge-v">Verified</span>
    : <span className="ag-badge ag-badge-nv">{s||"—"}</span>;

  return (
    <>
      <style>{css}</style>
      <div className="ag">
        {dbReady && (
          <div className="ag-db-bar">
            <span className="ag-db-dot"/>
            SQLite active — {agencies.length} agencies · {totalWithEmail} with email
            <span style={{flex:1}}/>
            <button className="ag-btn ag-btn-sm" onClick={exportSQLite}>↓ .sqlite</button>
            <button className="ag-btn ag-btn-sm" onClick={exportCSV}>↓ CSV</button>
          </div>
        )}

        <div className="ag-tabs">
          {[["cyndx","Cyndx (101)"],["all","All Agencies"],["scrape","Web Scrape"],["enrich","Enrich"],["export","Export"]].map(([id,lbl])=>(
            <button key={id} className={`ag-tab${tab===id?" on":""}`} onClick={()=>setTab(id)}>{lbl}</button>
          ))}
        </div>

        {/* ── CYNDX TAB ── */}
        {tab==="cyndx" && (
          <div>
            <div className="ag-cyndx-banner">
              <span className="ag-cyndx-icon">📊</span>
              <div className="ag-cyndx-text">
                <strong>101 agencies pre-loaded from your Cyndx export</strong> — filtered to US-only, visible rows only (274 hidden rows excluded). All 101 have contact emails. 71 are verified.
              </div>
            </div>
            {cyndxAlert && <div className={`ag-alert ag-alert-${cyndxAlert.type}`}>{cyndxAlert.msg}</div>}
            {!cyndxImported ? (
              <div className="ag-card">
                <div className="ag-sec">Import to database</div>
                <p style={{fontSize:13,color:"var(--color-text-secondary)",marginBottom:"1rem",lineHeight:1.6}}>
                  Click below to load all 101 agencies into the SQLite database. Duplicates are skipped automatically.
                </p>
                <div className="ag-row3" style={{marginBottom:"1rem"}}>
                  <div className="ag-metric"><div className="ag-metric-val">101</div><div className="ag-metric-lbl">total agencies</div></div>
                  <div className="ag-metric"><div className="ag-metric-val">101</div><div className="ag-metric-lbl">have email</div></div>
                  <div className="ag-metric"><div className="ag-metric-val">71</div><div className="ag-metric-lbl">verified emails</div></div>
                </div>
                <button className="ag-btn ag-btn-p" onClick={importCyndx} disabled={!dbReady}>Import 101 Cyndx agencies</button>
              </div>
            ) : (
              <div>
                <div className="ag-row3" style={{marginBottom:"1rem"}}>
                  <div className="ag-metric"><div className="ag-metric-val">{cyndxRows.length}</div><div className="ag-metric-lbl">in database</div></div>
                  <div className="ag-metric"><div className="ag-metric-val">{cyndxVerified}</div><div className="ag-metric-lbl">verified email</div></div>
                  <div className="ag-metric"><div className="ag-metric-val">{cyndxRows.length-cyndxVerified}</div><div className="ag-metric-lbl">not verified</div></div>
                </div>
                <div className="ag-card">
                  <div style={{display:"flex",gap:8,marginBottom:"0.75rem",flexWrap:"wrap",alignItems:"center"}}>
                    <input className="ag-input" style={{maxWidth:220}} placeholder="Search name, location…" value={searchQ} onChange={e=>setSearchQ(e.target.value)}/>
                    <select className="ag-select" style={{width:"auto"}} value={filterVer} onChange={e=>setFilterVer(e.target.value)}>
                      <option value="all">All verification</option>
                      <option value="yes">Verified only</option>
                      <option value="no">Not verified</option>
                    </select>
                    <span style={{fontSize:13,color:"var(--color-text-secondary)"}}>{filteredCyndx.length} shown</span>
                  </div>
                  <div className="ag-scroll">
                    <table className="ag-tbl">
                      <thead><tr><th>Agency</th><th>Contact</th><th>Title</th><th>Email</th><th>Verified</th><th>Location</th><th>Size</th><th>Revenue</th><th></th></tr></thead>
                      <tbody>
                        {filteredCyndx.map(a=>(
                          <tr key={a.id}>
                            <td>
                              <div style={{fontWeight:500,fontSize:13}}>{a.name}</div>
                              {a.website&&<a className="ag-link" href={a.website} target="_blank" rel="noopener">{a.domain}</a>}
                            </td>
                            <td style={{fontWeight:500,fontSize:13,whiteSpace:"nowrap"}}>{a.contact_name}</td>
                            <td style={{fontSize:12,color:"var(--color-text-secondary)"}}>{a.contact_title}</td>
                            <td><a className="ag-link" href={`mailto:${a.contact_email}`}>{a.contact_email}</a></td>
                            <td>{verBadge(a.email_status)}</td>
                            <td style={{fontSize:12,color:"var(--color-text-secondary)",whiteSpace:"nowrap"}}>{a.location}</td>
                            <td style={{fontSize:12,color:"var(--color-text-secondary)",whiteSpace:"nowrap"}}>{a.size}</td>
                            <td style={{fontSize:12,color:"var(--color-text-secondary)",whiteSpace:"nowrap"}}>{a.revenue}</td>
                            <td><button className="ag-btn ag-btn-sm ag-btn-danger" onClick={()=>deleteAgency(a.id)} style={{fontSize:11,padding:"3px 8px"}}>✕</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── ALL AGENCIES ── */}
        {tab==="all" && (
          <div>
            <div className="ag-row3" style={{marginBottom:"1rem"}}>
              <div className="ag-metric"><div className="ag-metric-val">{agencies.length}</div><div className="ag-metric-lbl">total</div></div>
              <div className="ag-metric"><div className="ag-metric-val">{agencies.filter(a=>a.source==="Cyndx").length}</div><div className="ag-metric-lbl">from Cyndx</div></div>
              <div className="ag-metric"><div className="ag-metric-val">{totalWithEmail}</div><div className="ag-metric-lbl">have email</div></div>
            </div>
            <div className="ag-card">
              <div style={{display:"flex",gap:8,marginBottom:"0.75rem",flexWrap:"wrap",alignItems:"center"}}>
                <input className="ag-input" style={{maxWidth:200}} placeholder="Search…" value={searchQ} onChange={e=>setSearchQ(e.target.value)}/>
                <select className="ag-select" style={{width:"auto"}} value={filterSource} onChange={e=>setFilterSource(e.target.value)}>
                  <option value="all">All sources</option>
                  <option value="Cyndx">Cyndx</option>
                  <option value="Web Search">Web Search</option>
                  <option value="Manual">Manual</option>
                </select>
                <select className="ag-select" style={{width:"auto"}} value={filterVerified} onChange={e=>setFilterVerified(e.target.value)}>
                  <option value="all">All emails</option>
                  <option value="yes">Verified</option>
                  <option value="no">Not verified</option>
                </select>
                <span style={{fontSize:13,color:"var(--color-text-secondary)"}}>{filtered.length} shown</span>
              </div>
              {filtered.length===0 ? <div className="ag-empty">No agencies match. Import Cyndx or run a web scrape.</div> : (
                <div className="ag-scroll">
                  <table className="ag-tbl">
                    <thead><tr><th>Agency</th><th>Contact</th><th>Email</th><th>Verified</th><th>Location</th><th>Source</th><th></th></tr></thead>
                    <tbody>
                      {filtered.map(a=>(
                        <tr key={a.id}>
                          <td><div style={{fontWeight:500}}>{a.name}</div>{a.website&&<a className="ag-link" href={a.website} target="_blank" rel="noopener">{a.domain}</a>}</td>
                          <td><div style={{fontSize:13,fontWeight:500,whiteSpace:"nowrap"}}>{a.contact_name||"—"}</div><div style={{fontSize:12,color:"var(--color-text-secondary)"}}>{a.contact_title}</div></td>
                          <td style={{fontSize:12}}>{a.contact_email?<a className="ag-link" href={`mailto:${a.contact_email}`}>{a.contact_email}</a>:<span style={{color:"var(--color-text-secondary)"}}>—</span>}</td>
                          <td>{a.email_status?verBadge(a.email_status):<span style={{color:"var(--color-text-secondary)",fontSize:12}}>—</span>}</td>
                          <td style={{fontSize:12,color:"var(--color-text-secondary)",whiteSpace:"nowrap"}}>{a.location}</td>
                          <td>{sourceBadge(a.source)}</td>
                          <td><button className="ag-btn ag-btn-sm ag-btn-danger" onClick={()=>deleteAgency(a.id)} style={{fontSize:11,padding:"3px 8px"}}>✕</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="ag-card">
              <div className="ag-sec">Add manually</div>
              <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"flex-end"}}>
                <div style={{flex:2}}><label className="ag-lbl">Name</label><input className="ag-input" value={manName} onChange={e=>setManName(e.target.value)} placeholder="Agency name"/></div>
                <div style={{flex:2}}><label className="ag-lbl">Website</label><input className="ag-input" value={manSite} onChange={e=>setManSite(e.target.value)} placeholder="https://…"/></div>
                <div style={{flex:1}}><label className="ag-lbl">Specialty</label><select className="ag-select" value={manSpec} onChange={e=>setManSpec(e.target.value)}>{SPECIALTIES.map(s=><option key={s}>{s}</option>)}</select></div>
                <div style={{flex:1}}><label className="ag-lbl">Location</label><input className="ag-input" value={manLoc} onChange={e=>setManLoc(e.target.value)} placeholder="City, State"/></div>
                <div><button className="ag-btn ag-btn-p" onClick={addManual} disabled={!manName||!manSite}>Add</button></div>
              </div>
            </div>
          </div>
        )}

        {/* ── WEB SCRAPE ── */}
        {tab==="scrape" && (
          <div>
            <div className="ag-card">
              <div className="ag-sec">Target specialties</div>
              <div className="ag-chip-row">
                {SPECIALTIES.map(s=>(
                  <button key={s} className={`ag-chip${selectedSpecialties.includes(s)?" on":""}`}
                    onClick={()=>setSelectedSpecialties(prev=>prev.includes(s)?prev.filter(x=>x!==s):[...prev,s])}>{s}</button>
                ))}
              </div>
              <div className="ag-field" style={{maxWidth:200}}>
                <label className="ag-lbl">Agencies per query</label>
                <input className="ag-input" type="number" min={3} max={20} value={maxPerQuery} onChange={e=>setMaxPerQuery(+e.target.value)}/>
              </div>
              <div className="ag-alert ag-alert-info" style={{marginBottom:"1rem"}}>
                Uses Claude + web search (API key from <code>.env</code>) to find real agencies from Agency Spotter, Clutch, AdForum, and the web. Deduplicates by domain automatically.
              </div>
              <div style={{display:"flex",gap:8}}>
                <button className="ag-btn ag-btn-p" onClick={runScrape} disabled={scraping||!dbReady||!selectedSpecialties.length}>
                  {scraping&&<span className="ag-spin"/>}{scraping?"Scraping…":"Start scrape"}
                </button>
                {scraping&&<button className="ag-btn ag-btn-danger ag-btn-sm" onClick={()=>{stopRef.current=true;}}>Stop</button>}
              </div>
            </div>
            {scraping&&<div className="ag-card"><div className="ag-progress"><div className="ag-progress-bar" style={{width:`${Math.round(progress/progressMax*100)}%`}}/></div><div style={{fontSize:12,color:"var(--color-text-secondary)"}}>{progress}/{progressMax} queries</div></div>}
            {scrapeLog.length>0&&<div className="ag-card"><div className="ag-sec">Log</div><div className="ag-log-box">{scrapeLog.map((l,i)=><div key={i} className={`ag-log-${l.type}`}><span style={{opacity:.6}}>{l.t} </span>{l.msg}</div>)}</div></div>}
          </div>
        )}

        {/* ── ENRICH ── */}
        {tab==="enrich" && (
          <div>
            <div className="ag-card">
              <div className="ag-sec">Contact enrichment (web-scraped agencies only)</div>
              <div className="ag-alert ag-alert-info" style={{marginBottom:"1rem"}}>
                Cyndx agencies already have contacts. This enriches web-scraped agencies that are missing contact info. Uses Claude + web search per agency.
              </div>
              <div style={{display:"flex",gap:8,marginBottom:"1rem"}}>
                <div className="ag-metric" style={{flex:1,textAlign:"left",padding:".75rem 1rem"}}><span style={{fontSize:13,color:"var(--color-text-secondary)"}}>Need enrichment: </span><strong>{agencies.filter(a=>!a.enriched).length}</strong></div>
                <div className="ag-metric" style={{flex:1,textAlign:"left",padding:".75rem 1rem"}}><span style={{fontSize:13,color:"var(--color-text-secondary)"}}>With email: </span><strong>{totalWithEmail}</strong></div>
              </div>
              <div style={{display:"flex",gap:8}}>
                <button className="ag-btn ag-btn-p" onClick={enrichAgencies} disabled={enriching||!agencies.filter(a=>!a.enriched).length}>
                  {enriching&&<span className="ag-spin"/>}{enriching?"Enriching…":"Enrich next 15"}
                </button>
                {enriching&&<button className="ag-btn ag-btn-danger ag-btn-sm" onClick={()=>{stopRef.current=true;}}>Stop</button>}
              </div>
            </div>
            {enrichLog.length>0&&<div className="ag-card"><div className="ag-sec">Enrichment log</div><div className="ag-log-box">{enrichLog.map((l,i)=><div key={i} className={`ag-log-${l.type}`}><span style={{opacity:.6}}>{l.t} </span>{l.msg}</div>)}</div></div>}
          </div>
        )}

        {/* ── EXPORT ── */}
        {tab==="export" && (
          <div>
            <div className="ag-row2" style={{marginBottom:"1rem"}}>
              <div className="ag-card">
                <div className="ag-sec">Export database</div>
                <p style={{fontSize:13,color:"var(--color-text-secondary)",marginBottom:"1rem",lineHeight:1.6}}>Download the full agency database. The .sqlite file opens in DB Browser, TablePlus, or any SQLite viewer.</p>
                <div style={{display:"flex",gap:8}}>
                  <button className="ag-btn ag-btn-p" onClick={exportSQLite}>↓ Export .sqlite</button>
                  <button className="ag-btn" onClick={exportCSV}>↓ Export CSV</button>
                </div>
              </div>
              <div className="ag-card">
                <div className="ag-sec">Push to outreach agent</div>
                <p style={{fontSize:13,color:"var(--color-text-secondary)",marginBottom:"1rem",lineHeight:1.6}}>Push all contacts with emails into the outreach agent's send queue. Only new contacts are added.</p>
                <div style={{marginBottom:8,fontSize:13}}><strong>{totalWithEmail}</strong> contacts ready</div>
                <button className="ag-btn ag-btn-p" onClick={pushToOutreach} disabled={!totalWithEmail}>→ Push to outreach agent</button>
              </div>
            </div>
            <div className="ag-card">
              <div className="ag-sec">Source breakdown</div>
              <div className="ag-row3">
                {["Cyndx","Web Search","Manual"].map(src=>(
                  <div key={src} className="ag-metric">
                    <div className="ag-metric-val">{agencies.filter(a=>a.source===src).length}</div>
                    <div className="ag-metric-lbl">{src}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
