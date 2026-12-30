-- Keep URLs, comments, publication state, dates and any editorial work intact.
UPDATE blog_posts AS b SET title=a.title, excerpt=a.summary, content_html=a.body,
 cover_media_id=CASE WHEN b.cover_media_id IN (16,17,18) OR b.cover_media_id IS NULL THEN a.cover ELSE b.cover_media_id END,
 published_at=COALESCE(b.published_at, CURRENT_TIMESTAMP)
FROM (VALUES
('local-3d-manufacturing-tanzania',35,'From a worn part to a printable replacement in Tanzania',
'How to measure a broken plastic part, test its fit cheaply and decide whether a local print makes sense.',
'<p>A cracked cover can put an otherwise usable device out of service. Before ordering a replacement or drawing a model, check what the cover actually does. A dust cap and a load-bearing latch may look similar, but they demand very different tests.</p>
<h3>Measure the mating surface</h3><p>Start with the undamaged assembly. Pick one flat face as a reference and measure every mounting hole from it. A warped part can give a plausible but incorrect distance between screws. Mark cable exits and the space a plug needs when it turns.</p>
<h3>Print only the uncertain features</h3><p>For a small workshop in Dodoma, a thin strip containing two screw holes and the edge of the cover can answer the first question in minutes. Does the part line up without forcing either screw? Print that strip in the same orientation as the final part. Record the material, layer height and hole sizes with the result.</p>
<h3>Choose a sensible production route</h3><p>Compare the cost of modelling, trial prints and finishing with the delivered price and lead time of a standard part. For a one-off enclosure, local iteration can be valuable. For a large repeat order, request a manufacturing quote before committing to dozens of prints. Keep the approved drawing and revision number so the next order starts from a tested design.</p>'),
('building-custom-iot-embedded-systems',32,'An IoT sensor that keeps working when the network drops',
'Design an embedded monitor that records measurements offline and synchronizes them without duplicate readings.',
'<p>Consider a water tank monitor whose connection disappears every afternoon. An empty chart might mean the tank ran dry, the sensor failed or the modem simply lost coverage. The first design decision is to separate taking a reading from sending it.</p>
<h3>Keep a local record</h3><p>Give each reading a device identifier, a sequence number, a measurement time and a quality flag. At one sample every five minutes, a day offline produces 288 records. Multiply that count by the stored record size, then allow space for indexing and longer outages. Choose storage that tolerates the expected write volume.</p>
<h3>Make retries ordinary</h3><p>Send batches when connectivity returns. The server can use the device and sequence number together to recognize a repeated record. Keep each batch until the server confirms receipt. Display the time of the latest measurement separately from the time of the latest upload.</p>
<h3>Test at the enclosure</h3><p>Disconnect the network during an upload, restart the controller and reconnect it. Compare sequence numbers on both sides. Repeat with the enclosure closed at the planned installation point because the housing and mounting position can change reception. A clear stale-data warning is more useful to an operator than an old reading presented as current.</p>'),
('tanzania-technological-development-2050',43,'When should a Tanzanian business add machine learning to its software?',
'A practical stock-planning example shows how to compare forecasts with simple rules before adding AI to a custom application.',
'<p>A shop that frequently runs out of a popular item might ask for an AI forecast. Start with the decision a person makes each week. How many units should the buyer order, and when will the supplier deliver them?</p>
<h3>Establish a baseline</h3><p>Build a report in the inventory application showing recent weekly sales, remaining stock and delivery times. Flag days when shelves were empty. Zero sales on those days tell us little about demand. A simple first estimate is the average of the previous four comparable weeks.</p>
<h3>Compare forecasts fairly</h3><p>Train a candidate model on earlier records and reserve later weeks for evaluation. Use only information that would have been known on each order date. Compare errors in units, then estimate how often each method would have left a shelf empty or tied up cash in excess stock. Review holiday periods and irregular deliveries separately.</p>
<h3>Design for the buyer</h3><p>Show the recommendation beside recent sales and the expected delivery date. Let the buyer adjust it and record a reason, such as an upcoming school order. Keep the simple calculation available when data is incomplete. Adopt the model only if the improvement justifies the ongoing work of monitoring and updating it.</p>')
) AS a(slug,cover,title,summary,body)
WHERE b.slug=a.slug AND b.title LIKE '[Article Title:%' AND b.excerpt LIKE '[Placeholder article excerpt:%'
AND b.content_html LIKE '<p>[Placeholder blog content.%' AND b.deleted_at IS NULL;
