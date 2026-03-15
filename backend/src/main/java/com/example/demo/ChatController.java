package com.example.demo;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import java.util.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*") // Allow Vite frontend
public class ChatController {

    @Value("${gemini.api.key:}")
    private String geminiApiKey;

    private final RestTemplate restTemplate = new RestTemplate();

    @PostMapping("/chat")
    public Map<String, String> chat(@RequestBody Map<String, String> request) {
        String userMessage = request.get("message");
        
        if (userMessage == null || userMessage.trim().isEmpty()) {
            return Map.of("response", "Please provide a valid message.");
        }

        // Check if API key is provided
        if (geminiApiKey == null || geminiApiKey.trim().isEmpty() || geminiApiKey.equals("YOUR_API_KEY_HERE")) {
            // Fallback simulated response via Java
            return Map.of("response", "[Java Backend] Notice: No API Key found in application.properties! \n\nYou said: '" + userMessage + "'. \n\nTo enable the real AI model, get a free Google Gemini key and add it to your backend application.properties.");
        }

        try {
            // Call Gemini API (Free tier)
            String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + geminiApiKey;
            
            // Format request body for Gemini API
            Map<String, Object> body = new HashMap<>();
            
            Map<String, Object> contentMap = new HashMap<>();
            Map<String, Object> partMap = new HashMap<>();
            partMap.put("text", "You are a helpful college assistant AI. Answer the following question succinctly up to 4 sentences max: " + userMessage);
            contentMap.put("parts", List.of(partMap));
            body.put("contents", List.of(contentMap));

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

            ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                // Parse the Gemini JSON response
                List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.getBody().get("candidates");
                if (candidates != null && !candidates.isEmpty()) {
                    Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
                    List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
                    String text = (String) parts.get(0).get("text");
                    return Map.of("response", text);
                }
            }
            
            return Map.of("response", "I could not generate a response from the AI model.");

        } catch (Exception e) {
            e.printStackTrace();
            return Map.of("response", "Error calling AI API: " + e.getMessage());
        }
    }
}
