package com.ticketbooking.dto;

import java.time.LocalDateTime;
import java.util.List;

public class EventSeatResponseDto {



        private Long eventId;
        private String eventName;
        private String venue;
        private LocalDateTime eventDate;

        private Integer totalSeats;
        private Integer availableSeats;

        private List<SeatResponseDto> seats;

        public EventSeatResponseDto(){}

    public EventSeatResponseDto(Long eventId, String eventName, String venue, LocalDateTime eventDate, Integer totalSeats, Integer availableSeats, List<SeatResponseDto> seats) {
        this.eventId = eventId;
        this.eventName = eventName;
        this.venue = venue;
        this.eventDate = eventDate;
        this.totalSeats = totalSeats;
        this.availableSeats = availableSeats;
        this.seats = seats;
    }

    // getters setters


    public Long getEventId() {
        return eventId;
    }

    public void setEventId(Long eventId) {
        this.eventId = eventId;
    }

    public String getEventName() {
        return eventName;
    }

    public void setEventName(String eventName) {
        this.eventName = eventName;
    }

    public String getVenue() {
        return venue;
    }

    public void setVenue(String venue) {
        this.venue = venue;
    }

    public LocalDateTime getEventDate() {
        return eventDate;
    }

    public void setEventDate(LocalDateTime eventDate) {
        this.eventDate = eventDate;
    }

    public Integer getTotalSeats() {
        return totalSeats;
    }

    public void setTotalSeats(Integer totalSeats) {
        this.totalSeats = totalSeats;
    }

    public Integer getAvailableSeats() {
        return availableSeats;
    }

    public void setAvailableSeats(Integer availableSeats) {
        this.availableSeats = availableSeats;
    }

    public List<SeatResponseDto> getSeats() {
        return seats;
    }

    public void setSeats(List<SeatResponseDto> seats) {
        this.seats = seats;
    }
}
