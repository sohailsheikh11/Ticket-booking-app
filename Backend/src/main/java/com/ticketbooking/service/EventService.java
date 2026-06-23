package com.ticketbooking.service;

import com.ticketbooking.dto.EventDto;
import com.ticketbooking.dto.EventRequestDto;
import com.ticketbooking.dto.EventResponseDto;
import com.ticketbooking.exception.EventNotFoundException;
import com.ticketbooking.exception.InsufficientSeatsException;
import com.ticketbooking.model.Event;
import com.ticketbooking.repository.EventRepository;
import jakarta.transaction.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;


import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class EventService {

    private final EventRepository eventRepository;

    public EventService(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    public List<EventDto> getAllEvents() {
        return eventRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public EventDto getEventById(Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new EventNotFoundException("Event not found with id: " + id));
        return convertToDTO(event);
    }

    public List<EventDto> getUpcomingEvents() {
        return eventRepository.findByEventDateAfter(LocalDateTime.now()).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public EventDto createEvent(EventDto eventDTO) {
        Event event = convertToEntity(eventDTO);
        event.setAvailableSeats(event.getTotalSeats());
        Event savedEvent = eventRepository.save(event);
        return convertToDTO(savedEvent);
    }

    @Transactional
    public void updateAvailableSeats(Long eventId, Integer seatsToBook) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new EventNotFoundException("Event not found"));

        if (event.getAvailableSeats() < seatsToBook) {
            throw new InsufficientSeatsException("Only " + event.getAvailableSeats() + " seats available");
        }

        event.setAvailableSeats(event.getAvailableSeats() - seatsToBook);
        eventRepository.save(event);
    }



    private EventDto convertToDTO(Event event) {
        EventDto dto = new EventDto();
        dto.setId(event.getId());
        dto.setName(event.getName());
        dto.setDescription(event.getDescription());
        dto.setCity(event.getCity());
        dto.setVenue(event.getVenue());
        dto.setEventDate(event.getEventDate());
        dto.setTotalSeats(event.getTotalSeats());
        dto.setAvailableSeats(event.getAvailableSeats());
        dto.setPrice(event.getPrice());
        return dto;
    }

    private Event convertToEntity(EventDto dto) {
        Event event = new Event();
        event.setName(dto.getName());
        event.setDescription(dto.getDescription());
        event.setVenue(dto.getVenue());
        event.setEventDate(dto.getEventDate());
        event.setTotalSeats(dto.getTotalSeats());
        event.setPrice(dto.getPrice());
        return event;
    }

    public List<EventDto> searchByCity(String city) {

       List<Event> events = eventRepository.findByCity(city);

       return events.stream().map(this::convertToDTO).collect(Collectors.toList());


    }

    public Page<EventDto> getEvents(int page, int size) {

        Pageable pageable =  PageRequest.of(page, size);

        return eventRepository
                .findAll(pageable)
                .map(this::convertToDTO);
    }
}
