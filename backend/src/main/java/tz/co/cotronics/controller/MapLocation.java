package tz.co.cotronics.controller;

import java.net.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Set;
import java.util.regex.Pattern;

final class MapLocation {
    private MapLocation() {}
    private static final Set<String> HOSTS = Set.of("www.google.com","maps.google.com","google.com","www.google.co.tz","maps.google.co.tz");

    static String embed(String input) {
        if (input==null || input.isBlank()) return "";
        try {
            URI uri=URI.create(input.strip().replace(" ","%20"));
            if (!"https".equals(uri.getScheme()) || uri.getUserInfo()!=null || uri.getPort()!=-1) throw new IllegalArgumentException();
            if ("maps.app.goo.gl".equals(uri.getHost()) || ("goo.gl".equals(uri.getHost()) && uri.getPath().startsWith("/maps/"))) {
                HttpClient client=HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).followRedirects(HttpClient.Redirect.NEVER).build();
                var req=HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(5)).GET().build();
                uri=URI.create(client.send(req,HttpResponse.BodyHandlers.discarding()).headers().firstValue("location").orElseThrow());
            }
            if (!"https".equals(uri.getScheme()) || uri.getUserInfo()!=null || uri.getPort()!=-1 || !HOSTS.contains(uri.getHost()))
                throw new IllegalArgumentException();
            String path=uri.getPath();
            if (path.equals("/maps/embed")) return uri.toASCIIString();
            String target="";
            if (uri.getRawQuery()!=null) for (String pair:uri.getRawQuery().split("&"))
                if (pair.startsWith("q=")||pair.startsWith("query=")) target=URLDecoder.decode(pair.substring(pair.indexOf('=')+1), StandardCharsets.UTF_8);
            var pin=Pattern.compile("!3d(-?[0-9.]+)!4d(-?[0-9.]+)").matcher(path);
            var center=Pattern.compile("@(-?[0-9.]+),(-?[0-9.]+)").matcher(path);
            if (pin.find()) target=pin.group(1)+","+pin.group(2);
            else if (target.isBlank() && path.startsWith("/maps/place/")) target=path.substring(12).split("/")[0].replace('+',' ');
            if (target.isBlank() && center.find()) target=center.group(1)+","+center.group(2);
            if (!target.isBlank()) return "https://www.google.com/maps?q="+URLEncoder.encode(target,StandardCharsets.UTF_8)+"&output=embed";
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
        } catch (java.io.IOException | RuntimeException ignored) {
            // A short link may have expired. Do not follow unverified redirect destinations.
        }
        throw new IllegalArgumentException("Open the location in Google Maps and paste the full address from your browser.");
    }
}
