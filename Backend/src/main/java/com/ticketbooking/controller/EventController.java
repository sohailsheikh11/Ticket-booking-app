package com.ticketbooking.controller;

import com.ticketbooking.dto.EventDto;
import com.ticketbooking.dto.EventRequestDto;
import com.ticketbooking.dto.EventResponseDto;
import com.ticketbooking.model.Event;
import com.ticketbooking.service.EventService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    public ResponseEntity<List<EventDto>> getUpcomingEvents(){

        return ResponseEntity.ok(eventService.getUpcomingEvents());

    }

    @GetMapping("/")
    public ResponseEntity<?> getAllEvents(){
       List<EventDto> events = eventService.getAllEvents();

       return ResponseEntity.ok(events);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getEventById(@PathVariable Long id){

     EventDto event =   eventService.getEventById(id);
     return ResponseEntity.ok(event);

    }

    @GetMapping("/city")
    public ResponseEntity<List<EventDto>> getEventsByCity(@RequestParam String city){

       return ResponseEntity.ok(eventService.searchByCity(city));

    }
    @GetMapping("/page")
    public ResponseEntity<?> getEventsByPage(@RequestParam(defaultValue = "0")
                                                 int page,

                                             @RequestParam(defaultValue = "5")
                                                 int size){

        return ResponseEntity.ok(eventService
                .getEvents(page, size));

    }

    @PostMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EventDto> createEvent(
            @RequestBody EventDto dto
    ) {

        EventDto event =
                eventService.createEvent(dto);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(event);
    }
}
