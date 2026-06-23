package com.ticketbooking.service;

import com.ticketbooking.dto.EventSeatResponseDto;
import com.ticketbooking.dto.SeatResponseDto;
import com.ticketbooking.exception.GeneralException;
import com.ticketbooking.model.Event;
import com.ticketbooking.model.Seat;
import com.ticketbooking.repository.EventRepository;
import com.ticketbooking.repository.SeatRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SeatService {

    private final SeatRepository seatRepository;
   private EventRepository eventRepository;

    public SeatService(SeatRepository seatRepository, EventRepository eventRepository) {
        this.seatRepository = seatRepository;
        this.eventRepository = eventRepository;
    }

    public EventSeatResponseDto getSeats(Long eventId) {

        Event event = eventRepository.findById(eventId).orElseThrow(()-> new GeneralException("Event not found"));

        List<SeatResponseDto> seat = seatRepository.findByEvent(event).stream().map(this::convertSeatDto).toList();
        EventSeatResponseDto eventSeatResponseDto = new EventSeatResponseDto();

        eventSeatResponseDto.setAvailableSeats(event.getAvailableSeats());
        eventSeatResponseDto.setTotalSeats(event.getTotalSeats());
        eventSeatResponseDto.setEventDate(event.getEventDate());
        eventSeatResponseDto.setEventName(event.getName());
        eventSeatResponseDto.setEventId(event.getId());
        eventSeatResponseDto.setSeats(seat);
        eventSeatResponseDto.setVenue(event.getVenue());

        return eventSeatResponseDto;


    }

    private SeatResponseDto convertSeatDto(Seat seat) {

        SeatResponseDto dto =
                new SeatResponseDto();

        dto.setId(seat.getId());
        dto.setSeatNumber(seat.getSeatNumber());
        dto.setRow(seat.getRowName());
        dto.setColumn(seat.getColumnNo());

        dto.setSeatType(
                Seat.SeatType.REGULAR.toString()
        );

        dto.setStatus(
                seat.getStatus().name()
        );

        dto.setPrice(seat.getPrice());

        return dto;
    }


}
