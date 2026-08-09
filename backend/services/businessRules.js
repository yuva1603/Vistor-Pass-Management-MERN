import VisitorRequest from '../models/VisitorRequest.js';
import Visitor from '../models/Visitor.js';

// Rule 1: A visitor cannot have more than one active visit at the same time
export const checkActiveVisit = async (visitorId, visitDate) => {
  const startOfDay = new Date(visitDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(visitDate);
  endOfDay.setHours(23, 59, 59, 999);

  const existingRequest = await VisitorRequest.findOne({
    visitor: visitorId,
    visitDate: { $gte: startOfDay, $lte: endOfDay },
    status: { $in: ['Approved', 'CheckedIn'] }
  });
  return !existingRequest;
};

// Rule 2: Duplicate visitor registrations for the same visitor on the same date should not be allowed
export const checkDuplicateRegistration = async (visitorId, visitDate) => {
  const startOfDay = new Date(visitDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(visitDate);
  endOfDay.setHours(23, 59, 59, 999);

  const duplicate = await VisitorRequest.findOne({
    visitor: visitorId,
    visitDate: { $gte: startOfDay, $lte: endOfDay },
    status: { $nin: ['Cancelled', 'Rejected'] }
  });
  return !duplicate;
};

// Rule 3: Visit date cannot be earlier than the current date
export const validateVisitDate = (visitDate) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const inputDate = new Date(visitDate);
  inputDate.setHours(0, 0, 0, 0);
  return inputDate >= today;
};

// Rule 4: For today's registrations, expected arrival time cannot be earlier than current time
export const validateArrivalTime = (visitDate, arrivalTime) => {
  const today = new Date();
  const inputDate = new Date(visitDate);
  
  if (inputDate.toDateString() === today.toDateString()) {
    const currentTime = today.getHours() * 60 + today.getMinutes();
    const [hours, minutes] = arrivalTime.split(':').map(Number);
    const arrivalMinutes = hours * 60 + minutes;
    return arrivalMinutes >= currentTime;
  }
  return true;
};

// Rule 5: An employee cannot have more than three pending visitor requests awaiting approval
export const checkPendingLimit = async (employeeId) => {
  const count = await VisitorRequest.countDocuments({
    employeeToVisit: employeeId,
    status: 'Pending'
  });
  return count < 3;
};

// Rule 6: Visitors can only be checked in after approval
export const validateCheckIn = async (visitorRequestId) => {
  const request = await VisitorRequest.findById(visitorRequestId);
  return request?.status === 'Approved';
};

// Rule 7: A visitor who is already checked in cannot be checked in again until checked out
export const validateCheckInDouble = async (visitorId, visitDate) => {
  const startOfDay = new Date(visitDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(visitDate);
  endOfDay.setHours(23, 59, 59, 999);

  const request = await VisitorRequest.findOne({
    visitor: visitorId,
    visitDate: { $gte: startOfDay, $lte: endOfDay },
    status: 'CheckedIn'
  });
  return !request;
};

// Rule 8: Check-out time must always be later than check-in time
export const validateCheckOutTime = (checkInTime, checkOutTime) => {
  if (!checkInTime) return true;
  return new Date(checkOutTime) > new Date(checkInTime);
};

// Rule 9: Rejected visitor requests cannot be checked in
export const validateRejectedCheckIn = async (visitorRequestId) => {
  const request = await VisitorRequest.findById(visitorRequestId);
  return request?.status !== 'Rejected';
};

// Rule 10: Cancelled visits should not appear in active visitor lists
export const filterActiveLists = async (query) => {
  return VisitorRequest.find({
    ...query,
    status: { $nin: ['Rejected', 'Cancelled'] }
  });
};

export default {
  checkActiveVisit,
  checkDuplicateRegistration,
  validateVisitDate,
  validateArrivalTime,
  checkPendingLimit,
  validateCheckIn,
  validateCheckInDouble,
  validateCheckOutTime,
  validateRejectedCheckIn,
  filterActiveLists
};
