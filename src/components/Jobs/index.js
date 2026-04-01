import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import {BsSearch} from 'react-icons/bs'
import Header from '../Header'
import Profile from '../Profile'
import JobCard from '../JobCard'
import './index.css'

const employmentTypesList = [
  {label: 'Full Time', employmentTypeId: 'FULLTIME'},
  {label: 'Part Time', employmentTypeId: 'PARTTIME'},
  {label: 'Freelance', employmentTypeId: 'FREELANCE'},
  {label: 'Internship', employmentTypeId: 'INTERNSHIP'},
]

const salaryRangesList = [
  {salaryRangeId: '1000000', label: '10 LPA and above'},
  {salaryRangeId: '2000000', label: '20 LPA and above'},
  {salaryRangeId: '3000000', label: '30 LPA and above'},
  {salaryRangeId: '4000000', label: '40 LPA and above'},
]

const locationsList = [
  {locationId: 'HYDERABAD', label: 'Hyderabad'},
  {locationId: 'DELHI', label: 'Delhi'},
]

const apiStatusConstants = {
  initial: 'INITIAL',
  inProgress: 'IN_PROGRESS',
  success: 'SUCCESS',
  failure: 'FAILURE',
}

class Jobs extends Component {
  state = {
    jobsList: [],
    apiStatus: apiStatusConstants.initial,
    employmentTypes: [],
    minimumPackage: '',
    searchInput: '',
    locations: [],
  }

  componentDidMount() {
    this.getJobs()
  }

  getJobs = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})
    const jwtToken = Cookies.get('jwt_token')
    const {employmentTypes, minimumPackage, searchInput, locations} = this.state

    const employmentTypesQuery = employmentTypes.join(',')
    const locationsQuery = locations.join(',')

    const apiUrl = `https://apis.ccbp.in/jobs?employment_type=${employmentTypesQuery}&minimum_package=${minimumPackage}&search=${searchInput}&location=${locationsQuery}`

    const options = {
      headers: {Authorization: `Bearer ${jwtToken}`},
      method: 'GET',
    }
    const response = await fetch(apiUrl, options)
    if (response.ok === true) {
      const data = await response.json()
      const updatedJobsData = data.jobs.map(each => ({
        id: each.id,
        title: each.title,
        rating: each.rating,
        companyLogoUrl: each.company_logo_url,
        employmentType: each.employment_type,
        jobDescription: each.job_description,
        location: each.location,
        packagePerAnnum: each.package_per_annum,
      }))
      this.setState({
        jobsList: updatedJobsData,
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  onChangeSearchInput = event => {
    this.setState({searchInput: event.target.value})
  }

  onClickSearch = () => {
    this.getJobs()
  }

  onChangeEmploymentType = event => {
    const {value, checked} = event.target
    this.setState(prevState => {
      if (checked) {
        return {employmentTypes: [...prevState.employmentTypes, value]}
      }
      return {
        employmentTypes: prevState.employmentTypes.filter(
          each => each !== value,
        ),
      }
    }, this.getJobs)
  }

  onChangeSalaryRange = event => {
    this.setState({minimumPackage: event.target.value}, this.getJobs)
  }

  onChangeLocation = event => {
    const {value, checked} = event.target
    this.setState(prevState => {
      if (checked) {
        return {locations: [...prevState.locations, value]}
      }
      return {
        locations: prevState.locations.filter(each => each !== value),
      }
    }, this.getJobs)
  }

  renderEmploymentTypesFilter = () => (
    <>
      <h1 className='filter-heading'>Type of Employment</h1>
      <ul className='filters-list'>
        {employmentTypesList.map(each => (
          <li key={each.employmentTypeId} className='filter-item'>
            <input
              type='checkbox'
              id={each.employmentTypeId}
              value={each.employmentTypeId}
              className='filter-input'
              onChange={this.onChangeEmploymentType}
            />
            <label htmlFor={each.employmentTypeId} className='filter-label'>
              {each.label}
            </label>
          </li>
        ))}
      </ul>
    </>
  )

  renderSalaryRangesFilter = () => (
    <>
      <h1 className='filter-heading'>Salary Range</h1>
      <ul className='filters-list'>
        {salaryRangesList.map(each => (
          <li key={each.salaryRangeId} className='filter-item'>
            <input
              type='radio'
              id={each.salaryRangeId}
              value={each.salaryRangeId}
              name='salary'
              className='filter-input'
              onChange={this.onChangeSalaryRange}
            />
            <label htmlFor={each.salaryRangeId} className='filter-label'>
              {each.label}
            </label>
          </li>
        ))}
      </ul>
    </>
  )

  renderLocationsFilter = () => (
    <>
      <h1 className='filter-heading'>Location</h1>
      <ul className='filters-list'>
        {locationsList.map(each => (
          <li key={each.locationId} className='filter-item'>
            <input
              type='checkbox'
              id={each.locationId}
              value={each.locationId}
              className='filter-input'
              onChange={this.onChangeLocation}
            />
            <label htmlFor={each.locationId} className='filter-label'>
              {each.label}
            </label>
          </li>
        ))}
      </ul>
    </>
  )

  renderJobsListView = () => {
    const {jobsList} = this.state

    if (jobsList.length === 0) {
      return (
        <div className='no-jobs-view'>
          <img
            src='https://assets.ccbp.in/frontend/react-js/no-jobs-img.png'
            alt='no jobs'
            className='no-jobs-img'
          />
          <h1 className='no-jobs-heading'>No Jobs Found</h1>
          <p className='no-jobs-description'>
            We could not find any jobs. Try other filters
          </p>
        </div>
      )
    }

    return (
      <ul className='jobs-list'>
        {jobsList.map(eachJob => (
          <JobCard key={eachJob.id} jobDetails={eachJob} />
        ))}
      </ul>
    )
  }

  onClickRetry = () => {
    this.getJobs()
  }

  renderJobsFailureView = () => (
    <div className='jobs-failure-view'>
      <img
        src='https://assets.ccbp.in/frontend/react-js/failure-img.png'
        alt='failure view'
        className='jobs-failure-img'
      />
      <h1 className='jobs-failure-heading'>Oops! Something Went Wrong</h1>
      <p className='jobs-failure-description'>
        We cannot seem to find the page you are looking for
      </p>
      <button
        type='button'
        className='retry-button'
        onClick={this.onClickRetry}
      >
        Retry
      </button>
    </div>
  )

  renderJobsView = () => {
    const {apiStatus} = this.state

    switch (apiStatus) {
      case apiStatusConstants.inProgress:
        return (
          <div className='loader-container' data-testid='loader'>
            <Loader type='ThreeDots' color='#ffffff' height='50' width='50' />
          </div>
        )
      case apiStatusConstants.success:
        return this.renderJobsListView()
      case apiStatusConstants.failure:
        return this.renderJobsFailureView()
      default:
        return null
    }
  }

  renderSearchInput = () => {
    const {searchInput} = this.state

    return (
      <div className='search-input-container'>
        <input
          type='search'
          role='searchbox'
          className='search-input'
          value={searchInput}
          onChange={this.onChangeSearchInput}
          placeholder='Search'
        />
        <button
          type='button'
          className='search-button'
          onClick={this.onClickSearch}
          data-testid='searchButton'
        >
          <BsSearch className='search-icon' />
        </button>
      </div>
    )
  }

  render() {
    return (
      <div className='jobs-bg-container'>
        <Header />
        <div className='jobs-content'>
          <aside className='filters-group-container'>
            <Profile />
            <hr className='separator' />
            {this.renderEmploymentTypesFilter()}
            <hr className='separator' />
            {this.renderSalaryRangesFilter()}
            <hr className='separator' />
            {this.renderLocationsFilter()}
          </aside>
          <main className='jobs-list-container'>
            {this.renderSearchInput()}
            {this.renderJobsView()}
          </main>
        </div>
      </div>
    )
  }
}

export default Jobs
